# Title: CtrlF
website link: https://ctrlf.info/

## Design Document

Our full Software Design Document (architecture, database, UML diagrams, and REST API) is here:

📄 [Design.pdf](docs/Design.pdf)

## Local Development with Docker

Install and start Docker Desktop (or Docker Engine with the Compose plugin).
From the repository root, run:

```bash
docker compose up --build
```

Open **http://localhost:3000** and create an account using **Create Account**.
No local Java, Node.js, MySQL installation, SQL imports, or `.env` file is needed.
The first build downloads the images and dependencies and can take several minutes.

Compose starts MySQL, creates the tables, imports the sample data and approved tags,
then starts Spring Boot and the frontend after their dependencies are healthy.
The browser sends API requests through the frontend server, so session cookies and
resource subpage URLs work through the same address. Only the frontend port is
published; this database is separate from any MySQL database installed on your machine.

To run in the background, use `docker compose up --build -d`. To stop:

```bash
docker compose down
```

Accounts, resource posts, and edits persist in the `database-data` Docker volume.
Schema and sample-data initialization runs only when that volume is first created.
Rebuilding images does not rerun SQL initialization or apply future migrations.
For later schema changes, apply the project's relevant SQL migration to the container
database, or reset a disposable development database as described below.

To **delete all Docker database data** and start over with the current sample data:

```bash
docker compose down --volumes
docker compose up --build
```

If port 3000 is busy, set `APP_PORT` (for example, `APP_PORT=3001 docker compose up --build`
on macOS/Linux, or `$env:APP_PORT=3001` before the command in PowerShell).
For startup problems, run `docker compose ps` and `docker compose logs database backend frontend`.
The default database passwords are for local development. Optional `MYSQL_PASSWORD`
and `MYSQL_ROOT_PASSWORD` environment variables override them when creating a fresh volume.


## AWS
The application runs on an AWS EC2 instance using Docker Compose. The frontend serves the React application and handles API requests to the Spring Boot backend. The backend connects to an Amazon RDS MySQL database.

### Structure

The application is hosted on an AWS EC2 instance running two Docker containers: a frontend and a backend.

- The frontend container uses Nginx to serve the React application. Users access the site through an HTTPS entry point, which forwards requests to the frontend. Nginx forwards requests beginning with `/api` to the backend over a private Docker network.

- The backend container runs the Spring Boot application and handles authentication, application logic, and database operations. Its port 8080 is available within the Docker network and is not exposed directly to the internet.

### Updating the Application

From the project directory on EC2:

```bash
git switch main
git pull --ff-only origin main

sudo docker compose --env-file .env.aws -f compose.aws.yaml up -d --build
```

Check service status and backend logs:

```bash
sudo docker compose --env-file .env.aws -f compose.aws.yaml ps
sudo docker compose --env-file .env.aws -f compose.aws.yaml logs --tail=100 backend
```

The frontend starts after the backend passes its health check.

### Database Changes

RDS is managed separately from the application containers. Rebuilding containers does not apply changes from `schema.sql` to the existing database.

- Apply required database migrations before starting a version that depends on them.


## Team and Roles
Dara Alegre - Scrum Master, Developer
Bryan Sandoval - Product Owner, Developer 
Anthony Cortez - Developer
Jonathan De La Paz Posadas - Developer

## Problem Statement
There is a severe lack of an online space for game developers to discuss their work and problems they encounter with game development. Many developers have to go in between many sites to cover their ground for all they wish to do in game development. It’s important for game developers to have a centralized platform to find others in their space, gain valuable resources and find places to apply their skills.


## Project Description
Our product is a website intended to be a community platform catered towards game developers. Users will be able to create accounts, profiles, share and discover libraries and development resources, ask questions about programming problems, and provide solutions to other game developers. The website will provide features for discovering game jams, seeking for freelance developers, and potential collaborators across different areas of game development, including music, programming, art, and other specialized roles. The platform will also allow users to create blog-style posts that document their game development journey, update about their projects, and promote their games.

### Game jams
- A place to host your own Jam similar to Itch 
- You can also choose to instead link to an outside jam board 
- The purpose is to have Jam’s easier to filter through and therefore easier to find what you're looking for. 

### Looking for work
- Allow people who are looking to hire make a job listing 

### Place to look for different types of developers
- Music
- Programming
- Art
- etc

### Connecting with other developers/finding potential collaborators

### Blogging about your game development journey
- Here you can post about recent discoveries you’ve made as a developer
- Post any updates regarding development or a new tool you've released
- Pin important stuff to the top of your blog. 
- Promote your games!



## What does Ready Mean?
Ready means your snippet of code for a particular issue/part of the project is ready to be reviewed by the team.

## What does Done Mean?
Done means that the snippet of code that was submitted for reviewed has been checked, is bug free, and ready to be merged to main.

## Stakeholders
- New Game Developers 
- Experienced Game Developers
- Recruiters in the industry 
- Freelancers
- Game Jam Hosts

