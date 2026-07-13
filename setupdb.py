# -*- coding: utf-8 -*-
# SPDX-License-Identifier: Apache-2.0

"""
Setup the MongoDB database for the dictionary application.
This script connects to a MongoDB server, creates a database and collection.
"""

from pymongo import MongoClient
import ijson
from dotenv import load_dotenv
import os

load_dotenv()  # Load environment variables from .env file

# MongoDB configuration from environment variables
MONGODB_URI = os.getenv('MONGODB_URI', 'mongodb://localhost:27017')
MONGODB_ADMIN_URI = os.getenv('MONGODB_ADMIN_URI', 'mongodb://localhost:27017')
MONGODB_USER = os.getenv('MONGODB_USER', 'dict_user')
MONGODB_PASSWORD = os.getenv('MONGODB_PASSWORD', '')
MONGODB_DATABASE = os.getenv('MONGODB_DATABASE', 'dictionary_chinese')

PROCESSED_DICTIONARY_PATH = {
    'zh': {
        'char': 'processed/chinese/char.json',
        'word': 'processed/chinese/word.json'
    }
}


def create_user(uri: str, username: str, password: str):
    with MongoClient(uri) as client:
        admin_db = client['admin']
        try:
            admin_db.command("createUser", username, pwd=password, roles=[{"role": "readWrite", "db": MONGODB_DATABASE}])
            print(f"User '{username}' created successfully.")
        except Exception as e:
            print(f"Error creating user: {e}")


def load_zh_data() -> tuple[dict, dict]:
    print("Loading original Chinese dictionary data...")
    char_original_data = {}
    word_original_data = {}

    with open(PROCESSED_DICTIONARY_PATH['zh']['char'], 'r', encoding='utf-8') as f:
        for item in ijson.items(f, 'item'):
            char_original_data[item['char']] = item

    with open(PROCESSED_DICTIONARY_PATH['zh']['word'], 'r', encoding='utf-8') as f:
        for item in ijson.items(f, 'item'):
            word_original_data[item['word']] = item

    return char_original_data, word_original_data

def insert_data_to_mongodb(char_data: dict, word_data: dict, uri: str, lang: str='zh',):
    match lang:
        case 'zh':
            print("Inserting Chinese dictionary data into MongoDB...")

            with MongoClient(uri) as client:
                db = client[MONGODB_DATABASE]
                char_collection = db['char']
                word_collection = db['word']

                # Insert character data
                char_docs = list(char_data.values())
                if char_docs:
                    char_collection.insert_many(char_docs)
                    print(f"Inserted {len(char_docs)} character documents into MongoDB.")
                    # Create index on 'char' field
                    char_collection.create_index('char')
                    print("Created index on 'char' field for char collection.")
                
                # Insert word data
                word_docs = list(word_data.values())
                if word_docs:
                    word_collection.insert_many(word_docs)
                    print(f"Inserted {len(word_docs)} word documents into MongoDB.")
                    # Create index on 'word' field
                    word_collection.create_index('word')
                    print("Created index on 'word' field for word collection.")


def main():
    # Build URI with credentials
    if MONGODB_USER and MONGODB_PASSWORD:
        uri = f"mongodb://{MONGODB_USER}:{MONGODB_PASSWORD}@localhost:27017/{MONGODB_DATABASE}?authSource=admin"
    else:
        uri = MONGODB_URI
    
    char_data, word_data = load_zh_data()
    create_user(MONGODB_ADMIN_URI, MONGODB_USER, MONGODB_PASSWORD)
    insert_data_to_mongodb(char_data, word_data, lang='zh', uri=uri)        


if __name__ == '__main__':
    main()