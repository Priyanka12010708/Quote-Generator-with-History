# Quote Generator with History

A full-stack web application that fetches random quotes from an external API and saves them in an SQLite database.

## Features

- Generate random quotes using an external API.
- Display quote text and author.
- Save generated quotes in SQLite.
- View previously generated quotes.
- Display date and time of saved quotes.
- Clear quote history.
- Responsive user interface.

## Requirements

Python 3.10 or newer.

## Installation

Install the dependencies:

pip install -r requirements.txt

## Run the application

python app.py

Open http://127.0.0.1:5000 in your browser.

## API Endpoints

GET /api/quote - Fetches a random quote and saves it.

GET /api/history - Displays saved quote history.

DELETE /api/history - Clears saved quote history.

GET /api/health - Checks application status.

## External API

https://dummyjson.com/quotes/random

## Database

SQLite automatically creates quotes.db and the quote_history table.

## Technologies

Python, Flask, Requests, SQLite, HTML, CSS, JavaScript and REST API.
