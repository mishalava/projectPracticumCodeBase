Чтобы запустить сайт и проверить работоспособность, выполните следующие действия:

В первом терминале выполните эти команды
1. python -m venv .venv
2. .\.venv\Scripts\python.exe -m pip install -r backend/requirements.txt
3. .\.venv\Scripts\python.exe -m uvicorn backend.main:app --reload

Во втором терминале ввыполните следующие команды:
1. Перейдите в папку frontend
2. npm ci
3. npm run dev

Логин и пароль для проверок:
Логин — ivan@mail.ru
Пароль — 12345