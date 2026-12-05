# DevOps Final

Node.js, Docker Compose, GitHub Actions, Prometheus, Grafana и Ansible.

## Запуск

```bash
docker compose up -d
docker compose ps
```

| Адрес | Результат |
| --- | --- |
| http://localhost:3000 | DevOps Final Project |
| http://localhost:3000/health | Статус приложения |
| http://localhost:3000/metrics | Метрики приложения |
| http://localhost:9090/targets | Цель app со статусом UP |
| http://localhost:3001 | Grafana |

В Grafana первый вход с `admin / admin`. В Explore уже есть источник Prometheus. Для проверки выполните запрос `up{job="app"}`.

## CI/CD

На push и PR в main и develop запускаются lint и test. Тесты в CI проверяют маршруты, метрики и запрос к PostgreSQL. После push в main образ публикуется в GHCR с тегами latest и SHA коммита.

## Развертывание через Ansible

Плейбук рассчитан на Ubuntu и Debian с Ansible Core 2.18 или новее. Если пакет GHCR приватный, перед запуском выполните `sudo docker login ghcr.io -u VonOfficial` с токеном GitHub с правом `read:packages`. Если стек уже запущен из папки проекта, выполните `docker compose down`.

```bash
ansible-galaxy collection install -r requirements.yml
ansible-playbook -K deploy.yml
ansible-playbook -K deploy.yml
sudo docker compose -f /opt/devops-final/docker-compose.yml ps
```

Для запуска конкретной версии используйте тег коммита:

```bash
ansible-playbook -K deploy.yml -e app_image=ghcr.io/vonofficial/devops-final:SHA
```

При повторном запуске с той же версией ожидается `changed=0`.
