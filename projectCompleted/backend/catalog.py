import json
from pathlib import Path

from sqlalchemy import text

# Каталог из newProjectREACT. Числовые ключи старой базы остаются на месте.
COLUMNS = {
    'themes': {},
    'places': {'description': 'TEXT'},
    'halls': {'price_per_hour': 'INTEGER'},
    'hosts': {'price_per_hour': 'INTEGER', 'type': 'TEXT'},
    'snacks': {},
    'playlists': {'price': 'INTEGER'},
    'seatings': {'capacity': 'INTEGER'},
}


def setup_catalog(conn):
    for table, fields in COLUMNS.items():
        existing = {r.name for r in conn.execute(text(f'PRAGMA table_info({table})'))}
        for column, kind in {'code': 'TEXT', **fields}.items():
            if column not in existing:
                conn.execute(text(f'ALTER TABLE {table} ADD COLUMN {column} {kind}'))
        conn.execute(text(f'CREATE UNIQUE INDEX IF NOT EXISTS {table}_code ON {table}(code)'))

    if conn.execute(text('SELECT 1 FROM halls WHERE code IS NOT NULL LIMIT 1')).first():
        return

    seed = json.loads(Path(__file__).with_name('catalog.json').read_text(encoding='utf-8'))

    def insert(table, item, **fields):
        values = {'code': item['id'], 'name': item.get('title') or item.get('name'), **fields}
        columns = ', '.join(values)
        params = ', '.join(':' + key for key in values)
        conn.execute(text(f'INSERT INTO {table} ({columns}) VALUES ({params}) '
                          'ON CONFLICT(code) DO NOTHING'), values)

    for item in seed['themes']:
        # В исходной БД у тем уникальные названия.
        conn.execute(text('UPDATE themes SET code=:id, description=:description '
                          'WHERE name=:title AND code IS NULL'), item)
        insert('themes', item, description=item['description'])
    for item in seed['venues']:
        insert('places', item, city='', address=item['address'], description=item['description'])
    venues = dict(conn.execute(text('SELECT code,id FROM places WHERE code IS NOT NULL')).all())
    for item in seed['halls']:
        insert('halls', item, place_id=venues[item['venueId']], capacity=item['capacity'],
               price_per_hour=item['pricePerHour'])
    for item in seed['hosts']:
        insert('hosts', item, type=item['type'], description=item['description'],
               price_per_hour=item['pricePerHour'])
    for item in seed['meals']:
        insert('snacks', item, price=item['price'])
    for item in seed['music']:
        insert('playlists', item, price=item['price'], description=item['description'])
    for item in seed['seatings']:
        insert('seatings', item, capacity=item['capacity'], description=item['subtitle'])
