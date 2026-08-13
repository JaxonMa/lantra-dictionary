# Lantra Dictionary

[English README](./README_EN.md)

Lantra Dictionary 是一个基于 Flask 的中文词典 Web 应用。  
支持查询单个汉字和多字词语，并返回拼音、部首、释义和相关字词信息。

## 运行环境

- Python 3.12
- MongoDB（本地或远程）

安装依赖：

```bash
pip install -r requirements.txt
```

## 环境变量配置

在项目根目录创建 `.env` 文件（可从 `.env.example` 复制）：

```bash
cp .env.example .env
```

然后填写 MongoDB 配置：

- `MONGODB_URI`：应用和查询模块使用的 MongoDB 连接 URI。
- `MONGODB_ADMIN_URI`：`prepare.py setupdb` 用于创建数据库用户的管理员 URI。
- `MONGODB_USER`：词典数据库访问用户名。
- `MONGODB_PASSWORD`：对应用户密码。
- `MONGODB_DATABASE`：词典数据库名称（默认：`dictionary_chinese`）。

## Quick Start

1. 从 [数据来源](#数据来源) 下载原始词典数据文件。
2. 将所下载的文件放入 `prepare.py` 中 `DICTIONARY_PATH` 指定的路径。
3. 处理原始数据：

```bash
python prepare.py process
```

4. 完成 `.env` 配置后，执行以下命令设置MongoDB数据库：

```bash
python prepare.py setupdb
```

`python prepare.py setupdb` 会执行以下操作：
- 若在.env中提供了用户名和密码，则会尝试创建 MongoDB 用户；
- 将处理后的词典数据写入目标数据库。

5. 启动应用：

```bash
python app.py
```

6. 浏览器打开 `http://127.0.0.1:5000`。

## 认证说明

- `app.py` 与 `dictionary.py` 通过 `python-dotenv` 从 `.env` 读取 `MONGODB_URI`。
- 当设置了 `MONGODB_USER` 和 `MONGODB_PASSWORD` 时，`python prepare.py setupdb` 会构造带认证信息的 URI 进行数据导入。

## 主要文件与目录

- `app.py` - Flask 入口，定义页面路由及 `/lookup/<query>` API。
- `dictionary.py` - 查询模块，从 MongoDB 获取单字或词语结果。
- `prepare.py` - 数据预处理管线，提供 `process`（原始 JSON → 处理结果）与 `setupdb`（建用户并导入 MongoDB）两个子命令。
- `.env.example` - MongoDB 环境变量示例模板。
- `dictionary/chinese/` - 中文词典原始数据文件（仓库未完整包含）。
- `processed/chinese/` - `prepare.py process` 生成的处理结果文件。

## 数据来源

- [chinese-dictionary](https://github.com/mapull/chinese-dictionary)

  > **必需文件：** 从上述数据源下载后，请确保将以下文件复制到仓库的 `dictionary/chinese` 目录中：
  > - `character/char_base.json`
  > - `character/char-detail.json`
  > - `character/related.json`
  > - `word/word.json`
  >
  > 数据处理和导入脚本依赖以上文件方能正常运行。

## TODO

- 增加英文词典支持。
