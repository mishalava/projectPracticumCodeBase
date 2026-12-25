import hashlib
import hmac
import json
import os
import secrets
import shutil
import re
from datetime import date, datetime, time, timedelta
from typing import Literal
from pathlib import Path

from fastapi import FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from itsdangerous import URLSafeTimedSerializer, BadSignature
from pydantic import BaseModel, Field
from sqlalchemy import create_engine, text

from sqlalchemy.exc import IntegrityError

if __package__:
    from .catalog import COLUMNS, setup_catalog
else:
    from catalog import COLUMNS, setup_catalog

HOURS = 3
START_HOURS = range(9, 17)


def to_minutes(value):
    hours, minutes = map(int, value.split(':'))
    return hours * 60 + minutes


def time_range(start, end):
    start_minutes = to_minutes(start)
    end_minutes = to_minutes(end)
    if end_minutes <= start_minutes:
        end_minutes += 24 * 60
    return start_minutes, end_minutes
ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / 'ПО' / 'Backend + тестирование' / 'БД' / 'eventplanner.db'
DB = Path(os.environ.get('EVENTPLANNER_DB', ROOT / 'backend' / 'eventplanner.db'))
if not DB.exists():
    shutil.copyfile(SOURCE, DB)
engine = create_engine(f'sqlite:///{DB.as_posix()}')
with engine.begin() as conn:
    setup_catalog(conn)
    conn.execute(text('CREATE TABLE IF NOT EXISTS event_snapshots (event_id INTEGER PRIMARY KEY, data TEXT NOT NULL, FOREIGN KEY(event_id) REFERENCES events(id))'))
secret_file = ROOT / 'backend' / '.secret'
if not secret_file.exists():
    secret_file.write_text(secrets.token_hex(32))
signer = URLSafeTimedSerializer(os.environ.get('SECRET_KEY') or secret_file.read_text())
app = FastAPI(title='EventPlanner API')
app.add_middleware(CORSMiddleware, allow_origins=['http://localhost:5173', 'http://127.0.0.1:5173'], allow_methods=['*'], allow_headers=['*'])

class Credentials(BaseModel):
    email: str = Field(min_length=3, max_length=254)
    password: str = Field(min_length=5, max_length=128)

class Profile(BaseModel):
    email: str = Field(max_length=254)
    name: str = Field(default='', max_length=100)
    phone: str = Field(default='', max_length=40)

class Guest(BaseModel):
    name: str = Field(max_length=100)
    role: str = Field(default='', max_length=100)
    importance: Literal['regular', 'important', 'host'] = 'regular'
    seat: int | None = Field(default=None, ge=0, le=199)

class EventInput(BaseModel):
    theme_id: int
    hall_id: int
    host_id: int | None = None
    seating_id: int
    playlist_id: int
    event_date: date
    time_start: time
    time_end: time | None = None
    guests_count: int = Field(gt=0, le=200)
    guests: list[Guest] = Field(default_factory=list, max_length=200)
    snacks: dict[int, int] = Field(default_factory=dict)
    name: str = Field(min_length=1, max_length=100)
    phone: str = Field(min_length=1, max_length=40)
    email: str = Field(min_length=3, max_length=254)

def password_hash(password):
    salt = secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac('sha256', password.encode(), salt.encode(), 200000).hex()
    return f'pbkdf2${salt}${digest}'

def current_user(authorization: str = Header(default='')):
    try:
        return int(signer.loads(authorization.removeprefix('Bearer '), max_age=604800))
    except (BadSignature, ValueError):
        raise HTTPException(401, 'Войдите в аккаунт')

def row(conn, table, id):
    result = conn.execute(text(f'SELECT * FROM {table} WHERE id=:id'), {'id': id}).mappings().first()
    if not result:
        raise HTTPException(400, f'Не найдено: {table}')
    return dict(result)

@app.get('/api/health')
def health(): return {'status': 'ok'}

def clean_email(value):
    email = value.strip().lower()
    if not re.fullmatch(r'[^\s@]+@[^\s@]+\.[^\s@]{2,}', email):
        raise HTTPException(400, 'Введите корректный email')
    return email


def profile(conn, user_id):
    user = conn.execute(text('SELECT id,email,name,phone FROM users WHERE id=:id'),
                        {'id': user_id}).mappings().first()
    if not user:
        raise HTTPException(401, 'Войдите в аккаунт')
    return dict(user)


@app.get('/api/me')
def get_profile(authorization: str = Header(default='')):
    with engine.connect() as conn:
        return profile(conn, current_user(authorization))


@app.patch('/api/me')
def update_profile(data: Profile, authorization: str = Header(default='')):
    user_id = current_user(authorization)
    params = dict(id=user_id, name=data.name.strip(), phone=data.phone.strip(),
                  email=clean_email(data.email))
    with engine.begin() as conn:
        try:
            conn.execute(text('UPDATE users SET name=:name,phone=:phone,email=:email WHERE id=:id'), params)
        except IntegrityError:
            raise HTTPException(409, 'Этот email уже занят')
        return profile(conn, user_id)


@app.post('/api/register')
def register(data: Credentials):
    email = clean_email(data.email)
    with engine.begin() as conn:
        try:
            user_id = conn.execute(text('INSERT INTO users (email,password) VALUES (:email,:password)'),
                                   {'email': email, 'password': password_hash(data.password)}).lastrowid
        except IntegrityError:
            raise HTTPException(409, 'Такой email уже зарегистрирован')
        return {'token': signer.dumps(user_id), **profile(conn, user_id)}

@app.post('/api/login')
def login(data: Credentials):
    with engine.begin() as conn:
        user = conn.execute(text('SELECT * FROM users WHERE email=:email'), {'email': data.email.strip().lower()}).mappings().first()
        if not user: raise HTTPException(401, 'Неверный email или пароль')
        stored = user['password']
        if stored.startswith('pbkdf2$'):
            _, salt, digest = stored.split('$')
            valid = hmac.compare_digest(digest, hashlib.pbkdf2_hmac('sha256', data.password.encode(), salt.encode(), 200000).hex())
        else:
            valid = hmac.compare_digest(stored.encode(), data.password.encode())
            if valid: conn.execute(text('UPDATE users SET password=:password WHERE id=:id'), {'password': password_hash(data.password), 'id': user['id']})
        if not valid: raise HTTPException(401, 'Неверный email или пароль')
        return {'token': signer.dumps(user['id']), **profile(conn, user['id'])}

@app.get('/api/catalog')
def catalog(planner: bool = False):
    result = {}
    with engine.connect() as conn:
        for table in COLUMNS:
            condition = 'code IS NOT NULL' if planner else 'code IS NULL'
            if not planner and table == 'themes':
                condition = '1=1'
            rows = conn.execute(text(f'SELECT * FROM {table} WHERE {condition} ORDER BY id'))
            result[table] = [dict(r) for r in rows.mappings()]
    if planner:
        result['hours'] = HOURS
    return result


@app.get('/api/availability')
def availability(hall_id: int, event_date: date):
    with engine.connect() as conn:
        row(conn, 'halls', hall_id)
        rows = conn.execute(text('SELECT time_start,time_end FROM events WHERE hall_id=:hall AND event_date=:day'),
                            {'hall': hall_id, 'day': event_date.isoformat()})
        booked = [time_range(r.time_start, r.time_end) for r in rows.all()]
        return [f'{hour:02}:00' for hour in START_HOURS
                if any(hour * 60 < booked_end and hour * 60 + HOURS * 60 > booked_start
                       for booked_start, booked_end in booked)]


@app.post('/api/events')
def create_event(data: EventInput, authorization: str = Header(default='')):
    user_id = current_user(authorization)
    with engine.begin() as conn:
        # Сначала берём блокировку записи, чтобы две заявки не заняли один интервал.
        conn.execute(text('BEGIN IMMEDIATE'))
        profile(conn, user_id)
        theme = row(conn, 'themes', data.theme_id)
        hall = row(conn, 'halls', data.hall_id)
        place = row(conn, 'places', hall['place_id'])
        seating = row(conn, 'seatings', data.seating_id)
        playlist = row(conn, 'playlists', data.playlist_id)
        host = row(conn, 'hosts', data.host_id) if data.host_id is not None else None
        planner = hall['code'] is not None
        if not data.name.strip() or not data.phone.strip():
            raise HTTPException(400, 'Заполните имя и телефон')
        data.email = clean_email(data.email)
        if planner:
            if not (theme['code'] and seating['code'] and playlist['code']) or (host and not host['code']):
                raise HTTPException(400, 'Проверьте выбранные услуги')
            digits = re.sub(r'\D', '', data.phone)
            if not (len(digits) == 11 and digits[0] in ('7', '8')):
                raise HTTPException(400, 'Введите корректный телефон (8 или +7 и 10 цифр)')
            if data.event_date < date.today():
                raise HTTPException(400, 'Нельзя выбрать прошедшую дату')
            if data.time_start not in [time(hour) for hour in START_HOURS]:
                raise HTTPException(400, 'Выберите время начала из списка')
            # Бронь без заполненного списка гостей занимает как минимум одно место.
            data.guests_count = max(1, len(data.guests))
        elif seating['code'] or playlist['code'] or (host and host['code']):
            raise HTTPException(400, 'Проверьте выбранные услуги')
        if data.guests_count > hall['capacity']:
            raise HTTPException(400, 'Число гостей превышает вместимость зала')
        if not data.time_end or data.time_end == data.time_start:
            raise HTTPException(400, 'Время окончания должно быть позже начала')
        start_minutes, end_minutes = time_range(data.time_start.strftime('%H:%M'), data.time_end.strftime('%H:%M'))
        duration = (end_minutes - start_minutes) // 60
        if duration <= 0:
            raise HTTPException(400, 'Время окончания должно быть позже начала')
        seats = [g.seat for g in data.guests if g.seat is not None]
        limit = seating['capacity'] if planner else data.guests_count
        if (len(data.guests) > min(data.guests_count, limit) or len(set(seats)) != len(seats)
                or any(seat >= limit for seat in seats)):
            raise HTTPException(400, 'Проверьте выбранные места гостей')
        if not planner and any(g.seat is None or not g.name.strip() for g in data.guests):
            raise HTTPException(400, 'Укажите имена и места гостей')
        if any(q < 0 or q > 200 for q in data.snacks.values()): raise HTTPException(400, 'Неверное количество закусок')
        snacks = []
        for snack_id, quantity in data.snacks.items():
            if quantity:
                snack = row(conn, 'snacks', snack_id)
                if bool(snack['code']) != planner:
                    raise HTTPException(400, 'Проверьте выбранные закуски')
                snacks.append({**snack, 'quantity': quantity})
        total = sum(s['price'] * s['quantity'] for s in snacks)
        if planner:
            total += duration * (hall['price_per_hour'] + (host['price_per_hour'] if host else 0)) + playlist['price']
        start, end = data.time_start.strftime('%H:%M'), data.time_end.strftime('%H:%M')
        new_start, new_end = time_range(start, end)
        booked = conn.execute(text('SELECT time_start,time_end FROM events WHERE hall_id=:hall AND event_date=:date'), {'hall': data.hall_id, 'date': str(data.event_date)}).all()
        if any(new_start < booked_end and new_end > booked_start
               for booked_start, booked_end in (time_range(r.time_start, r.time_end) for r in booked)):
            raise HTTPException(409, 'Зал уже занят в выбранное время')
        params = dict(user_id=user_id, theme_id=data.theme_id, hall_id=data.hall_id, host_id=data.host_id, seating_id=data.seating_id, playlist_id=data.playlist_id, event_date=str(data.event_date), time_start=start, time_end=end, guests_count=data.guests_count, total_price=total)
        result = conn.execute(text('INSERT INTO events (user_id,theme_id,hall_id,host_id,seating_id,playlist_id,event_date,time_start,time_end,guests_count,total_price,status) VALUES (:user_id,:theme_id,:hall_id,:host_id,:seating_id,:playlist_id,:event_date,:time_start,:time_end,:guests_count,:total_price,\'submitted\')'), params)
        event_id = result.lastrowid
        for guest in data.guests:
            conn.execute(text('INSERT INTO guests (event_id,name,role) VALUES (:event_id,:name,:role)'), {'event_id': event_id, 'name': guest.name, 'role': 'host' if guest.importance == 'host' or (not planner and guest.role == 'host') else 'guest'})
        for snack in snacks:
            conn.execute(text('INSERT INTO event_snacks (event_id,snack_id,quantity) VALUES (:event_id,:snack_id,:quantity)'), {'event_id': event_id, 'snack_id': snack['id'], 'quantity': snack['quantity']})
        snapshot = {**data.model_dump(mode='json'), 'id': event_id, 'theme': theme, 'place': place, 'hall': hall, 'host': host, 'seating': seating, 'playlist': playlist, 'snacks': snacks, 'total_price': total}
        conn.execute(text('INSERT INTO event_snapshots (event_id,data) VALUES (:id,:data)'), {'id': event_id, 'data': json.dumps(snapshot, ensure_ascii=False)})
        return snapshot

@app.get('/api/events')
def events(authorization: str = Header(default='')):
    user_id = current_user(authorization)
    with engine.connect() as conn:
        records = conn.execute(text('SELECT e.*, s.data FROM events e LEFT JOIN event_snapshots s '
                                    'ON e.id=s.event_id WHERE e.user_id=:user_id ORDER BY e.id DESC'),
                               {'user_id': user_id}).mappings()
        result = []
        for record in records:
            if record['data']:
                result.append(json.loads(record['data']))
                continue
            # В исходной SQLite есть записи без снимка конфигурации.
            event = dict(record)
            for key, table in [('theme', 'themes'), ('hall', 'halls'), ('host', 'hosts'),
                               ('seating', 'seatings'), ('playlist', 'playlists')]:
                item_id = record[key + '_id']
                event[key] = row(conn, table, item_id) if item_id else None
            event['place'] = row(conn, 'places', event['hall']['place_id'])
            params = {'id': record['id']}
            event['snacks'] = [dict(r) for r in conn.execute(text(
                'SELECT s.*, es.quantity FROM snacks s JOIN event_snacks es ON es.snack_id=s.id '
                'WHERE es.event_id=:id'), params).mappings()]
            event['guests'] = [dict(r) for r in conn.execute(text(
                'SELECT name,role FROM guests WHERE event_id=:id'), params).mappings()]
            result.append(event)
        return result


@app.delete('/api/events/{event_id}')
def cancel_event(event_id: int, authorization: str = Header(default='')):
    params = {'id': event_id, 'user': current_user(authorization)}
    with engine.begin() as conn:
        conn.execute(text('BEGIN IMMEDIATE'))
        if not conn.execute(text('SELECT id FROM events WHERE id=:id AND user_id=:user'), params).first():
            raise HTTPException(404, 'Бронирование не найдено')
        for table in ['event_snapshots', 'guests', 'event_snacks']:
            conn.execute(text(f'DELETE FROM {table} WHERE event_id=:id'), params)
        conn.execute(text('DELETE FROM events WHERE id=:id AND user_id=:user'), params)
    return {'id': event_id}
