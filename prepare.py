# -*- coding: utf-8 -*-
# SPDX-License-Identifier: Apache-2.0

"""Data preparation pipeline.

Two steps, run in order from the repo root:

    python prepare.py process   # Convert raw dictionary files into processed JSON
    python prepare.py setupdb   # Create the database user and import into MongoDB

Author: Jaxon Ma
Date: 2026-8-13
"""

import argparse
import json
import os
import time

import ijson
from dotenv import load_dotenv
from pymongo import MongoClient

load_dotenv()

# Paths of the raw dictionary files downloaded from mapull/chinese-dictionary.
DICTIONARY_PATH = {
    'zh': {
        'char_base': 'dictionary/chinese/char_base.json',
        'char_detail': 'dictionary/chinese/char_detail.json',
        'related': 'dictionary/chinese/related.json',
        'word': 'dictionary/chinese/word.json',
    },
}

# Output paths of the processed files consumed by the ``setupdb`` step.
PROCESSED_DICTIONARY_PATH = {
    'zh': {
        'char': 'processed/chinese/char.json',
        'word': 'processed/chinese/word.json',
    },
}

# MongoDB configuration from environment variables.
MONGODB_URI = os.getenv('MONGODB_URI', 'mongodb://localhost:27017')
MONGODB_ADMIN_URI = os.getenv('MONGODB_ADMIN_URI', 'mongodb://localhost:27017')
MONGODB_USER = os.getenv('MONGODB_USER', 'dict_user')
MONGODB_PASSWORD = os.getenv('MONGODB_PASSWORD', '')
MONGODB_DATABASE = os.getenv('MONGODB_DATABASE', 'dictionary_chinese')


def load_keyed(path: str, key: str) -> dict:
    """Load a JSON array from ``path`` into a dict keyed by ``key``."""
    data = {}
    with open(path, 'r', encoding='utf-8') as f:
        for item in ijson.items(f, 'item'):
            data[item[key]] = item
    return data


def load_data() -> tuple[dict, dict, dict, dict]:
    """Load the raw dictionary files into dicts keyed by character or word."""
    print('Loading dictionary data...')
    paths = DICTIONARY_PATH['zh']
    return (
        load_keyed(paths['char_base'], 'char'),
        load_keyed(paths['char_detail'], 'char'),
        load_keyed(paths['related'], 'char'),
        load_keyed(paths['word'], 'word'),
    )


def process_char_data(char_base_data: dict, char_detail_data: dict, related_data: dict) -> list:
    """Merge base, detail and related data into one document per character."""
    results = []
    for char, base_item in char_base_data.items():
        char_result = {
            'char': char,
            'pinyin': base_item.get('pinyin', []),
            'radicals': base_item.get('radicals', ''),
            'pronunciations': [],
            'related_char': [],
        }

        # Attach per-pronunciation explanations from the detail data.
        pronunciations = char_detail_data.get(char, {}).get('pronunciations', [])
        for pron in pronunciations:
            explanations = pron.get('explanations', [])
            char_result['pronunciations'].append({
                'pinyin': pron.get('pinyin', ''),
                'explanation': [exp['content'] for exp in explanations if 'content' in exp],
            })

        # Attach synonym characters as related entries.
        char_result['related_char'] = related_data.get(char, {}).get('synonyms', [])

        results.append(char_result)

    return results


def process_word_data(word_data: dict) -> list:
    """Flatten raw word entries into documents with spaced pinyin."""
    results = []
    for word, item in word_data.items():
        syllables = []
        for syllable in item.get('pinyin', '').split():
            # Insert spaces between uppercase letters (syllable initials).
            if syllable and syllable[0].isupper():
                syllable = ' '.join(list(syllable))
            syllables.append(syllable)

        results.append({
            'word': word,
            'pinyin': ' '.join(syllables),
            'explanation': item.get('explanation', []),
        })

    return results


def cmd_process():
    """Convert the raw dictionary files into processed JSON files."""
    os.makedirs('processed/chinese', exist_ok=True)
    char_base_data, char_detail_data, related_data, word_data = load_data()

    print('Processing Chinese characters...')
    start = time.time()
    char_results = process_char_data(char_base_data, char_detail_data, related_data)
    with open(PROCESSED_DICTIONARY_PATH['zh']['char'], 'w', encoding='utf-8') as f:
        json.dump(char_results, f, ensure_ascii=False, indent=2)
    print(f'Time taken: {time.time() - start:.2f} seconds')

    print('Processing Chinese words...')
    start = time.time()
    word_results = process_word_data(word_data)
    with open(PROCESSED_DICTIONARY_PATH['zh']['word'], 'w', encoding='utf-8') as f:
        json.dump(word_results, f, ensure_ascii=False, indent=2)
    print(f'Time taken: {time.time() - start:.2f} seconds')

    print('Done.')


def create_user(uri: str, username: str, password: str):
    """Create the dictionary database user with readWrite access.

    Errors (e.g. the user already exists) are printed but not fatal.
    """
    with MongoClient(uri) as client:
        try:
            client['admin'].command(
                'createUser',
                username,
                pwd=password,
                roles=[{'role': 'readWrite', 'db': MONGODB_DATABASE}],
            )
            print(f"User '{username}' created successfully.")
        except Exception as e:
            print(f'Error creating user: {e}')


def load_processed_data() -> tuple[dict, dict]:
    """Load the processed files produced by the ``process`` step."""
    print('Loading processed dictionary data...')
    paths = PROCESSED_DICTIONARY_PATH['zh']
    return load_keyed(paths['char'], 'char'), load_keyed(paths['word'], 'word')


def insert_data_to_mongodb(char_data: dict, word_data: dict, uri: str):
    """Replace the char/word collections with the processed data and rebuild indexes."""
    print('Inserting Chinese dictionary data into MongoDB...')

    with MongoClient(uri) as client:
        db = client[MONGODB_DATABASE]

        char_collection = db['char']
        char_docs = list(char_data.values())
        if char_docs:
            char_collection.delete_many({})  # Make the import idempotent
            char_collection.insert_many(char_docs)
            char_collection.create_index('char')
            print(f'Inserted {len(char_docs)} character documents into MongoDB.')

        word_collection = db['word']
        word_docs = list(word_data.values())
        if word_docs:
            word_collection.delete_many({})
            word_collection.insert_many(word_docs)
            word_collection.create_index('word')
            print(f'Inserted {len(word_docs)} word documents into MongoDB.')


def cmd_setupdb():
    """Create the database user (when configured) and import the processed data."""
    # With credentials set, import through an authenticated local URI.
    if MONGODB_USER and MONGODB_PASSWORD:
        uri = (
            f'mongodb://{MONGODB_USER}:{MONGODB_PASSWORD}@localhost:27017/'
            f'{MONGODB_DATABASE}?authSource=admin'
        )
    else:
        uri = MONGODB_URI

    char_data, word_data = load_processed_data()
    if MONGODB_USER and MONGODB_PASSWORD:
        create_user(MONGODB_ADMIN_URI, MONGODB_USER, MONGODB_PASSWORD)
    insert_data_to_mongodb(char_data, word_data, uri)


def main():
    """Parse subcommands and run the requested pipeline step."""
    parser = argparse.ArgumentParser(description='Data preparation pipeline for the dictionary app.')
    subparsers = parser.add_subparsers(dest='command', required=True)

    process_parser = subparsers.add_parser(
        'process', help='convert raw dictionary files into processed JSON'
    )
    process_parser.set_defaults(func=cmd_process)

    setupdb_parser = subparsers.add_parser(
        'setupdb', help='create the database user and import processed data into MongoDB'
    )
    setupdb_parser.set_defaults(func=cmd_setupdb)

    args = parser.parse_args()
    args.func()


if __name__ == '__main__':
    main()
