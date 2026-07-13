# -*- coding: utf-8 -*-
# SPDX-License-Identifier: Apache-2.0

"""查询字典（词典）模块

针对要查询的字词，对原始数据进行处理，得到适当的查询结果并返回。

Author: Jaxon Ma
Date: 2026-1-30
"""

from pymongo import MongoClient
from dotenv import load_dotenv
import os

load_dotenv()  # Load environment variables from .env file


def get_mongodb_uri() -> str:
    """Get MongoDB URI from environment variables"""
    return os.getenv('MONGODB_URI', 'mongodb://localhost:27017')


def lookup(query: str, client: MongoClient, uri: str | None = None) -> dict[str, str]:
    """查询字典（词典）
    Args:
        uri (str): MongoDB URI (optional, will use env if not provided)
        query (str): 要查询的字词
        client (MongoClient): MongoDB 客户端
    Returns:
        dict[str, str]: 查询结果
    """
    if uri is None:
        uri = get_mongodb_uri()
    
    language = 'zh'  # 目前仅支持中文查询，后续可根据需要添加其他语言的支持

    match language:
        case 'zh':
            if len(query) == 1:
                # 查询单个汉字
                db = client['dictionary_chinese']
                char_collection = db['char']
                result = char_collection.find_one({'char': query})
                if result:
                    result.pop('_id', None)  # 删除 MongoDB 自动生成的 _id 字段
                    return result
            else:
                # 查询汉字词语
                db = client['dictionary_chinese']
                word_collection = db['word']
                result = word_collection.find_one({'word': query})
                if result:
                    result.pop('_id', None)  # 删除 MongoDB 自动生成的 _id 字段
                    return result

    raise ValueError(f"未找到查询结果: {query}")


if __name__ == '__main__':
    uri = get_mongodb_uri()
    with MongoClient(uri) as client:
        char_query = lookup('蛇', client, uri)
        print(char_query)

        polyphonic_char_query = lookup('行', client, uri)
        print(polyphonic_char_query)

        word_query = lookup('蟒蛇', client, uri)
        print(word_query)
