# -*- coding: utf-8 -*-
# SPDX-License-Identifier: Apache-2.0

"""Flask web application entry point.

Serves the index and search-results pages and exposes the ``/lookup``
JSON API backed by the dictionary module.
"""

from flask import Flask, jsonify, render_template
from pymongo import MongoClient

import dictionary

app = Flask(__name__)
client = MongoClient(dictionary.get_mongodb_uri())  # Created once and shared across requests


@app.route('/')
def index():
    """Render the home page."""
    return render_template('index.html')


@app.route('/search-results')
def search_results():
    """Render the search results page."""
    return render_template('search-results.html')


@app.route('/lookup/<path:query>', methods=['GET'])
def lookup(query):
    """Look up a character or word and return the result as JSON."""
    try:
        return jsonify(dictionary.lookup(query, client))
    except ValueError as e:
        return jsonify({'error': str(e)})
    except Exception as e:
        return jsonify({'error': f'发生了未知错误: {str(e)}'})


if __name__ == '__main__':
    app.run(debug=True)
