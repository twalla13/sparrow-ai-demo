#This file will create a database connection
#SQLAlachemy is a popular library for working with databases in Python, its an ORM (Object Relational Mapper) that allows you to interact with databases using Python objects instead of writing raw SQL queries.

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base


# Create a database engine, this will be used to connect to the database

#DATABASE_URL is the URL for the database, in this case we are using SQLite and the database file will be named sparrow.db. The connect_args={"check_same_thread": False} is required for SQLite to allow multiple threads to access the database.
DATABASE_URL = "sqlite:///./sparrow.db" 

#The engine is the bridge between the python code and the database, it manages the connection to the database and allows you to execute SQL queries. The sessionmaker is a factory for creating new Session objects, which are used to interact with the database. The Base is a class that will be used as a base for all the models (tables) in the database.
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})

#SessionLocal will be used inside the API endpoints to create a new session for each request, this will allow us to interact with the database and perform CRUD operations. The autocommit=False means that the session will not automatically commit changes to the database, and autoflush=False means that the session will not automatically flush changes to the database before executing a query.
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()