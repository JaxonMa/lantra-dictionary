# -*- coding: utf-8 -*-
# SPDX-License-Identifier: Apache-2.0

"""Dictionary lookup module.

Queries the MongoDB database for a single character or a word and returns
the matching document without the database-generated ``_id`` field.

Author: Jaxon Ma
Date: 2026-1-30
"""

import os

from dotenv import load_dotenv
from pymongo import MongoClient

load_dotenv()  # Load environment variables from .env file

DATABASE_NAME = 'dictionary_chinese'  # Queries break if changed without updating this constant


def get_mongodb_uri() -> str:
    """Return the MongoDB URI from environment variables."""
    return os.getenv('MONGODB_URI', 'mongodb://localhost:27017')


def lookup(query: str, client: MongoClient) -> dict[str, object]:
    """Look up a character or word in the dictionary database.

    Single-character queries hit the ``char`` collection; longer queries
    hit the ``word`` collection.

    Args:
        query: The character or word to look up.
        client: An existing MongoDB client instance.

    Returns:
        The matching document with ``_id`` removed.

    Raises:
        ValueError: If no matching document is found.
    """
    # Only Chinese is supported for now; more languages can be added later.
    db = client[DATABASE_NAME]
    if len(query) == 1:
        collection, field = db['char'], 'char'
    else:
        collection, field = db['word'], 'word'

    result = collection.find_one({field: query})
    if result:
        result.pop('_id', None)  # Drop the auto-generated MongoDB id
        return result

    raise ValueError(f'未找到查询结果: {query}')


if __name__ == '__main__':
    uri = get_mongodb_uri()
    with MongoClient(uri) as client:
        print(lookup('蛇', client))
        print(lookup('行', client))
        print(lookup('蟒蛇', client))
