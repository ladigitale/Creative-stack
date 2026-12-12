/** Addon sql : requêtes SQL (DuckDB-wasm, local) sur des lignes de DataProvider, des fichiers CSV / Parquet ou des adresses https. */
export { SonicSql, parseQueries, cleanError, MAX_ROWS_LIMIT, type SqlState, type SqlResult, type SqlTableInfo } from "./sql";
export { checkQuery, bindParams, sqlLiteral, tokenize, isTableName, MAX_SQL_CHARS } from "./guard";
export { parseTables, inputOf, formatOf, sniffText, type TableInput, type TableSpec, type TableFormat } from "./inputs";
export { setSqlEngineFactory, createSqlEngine, wrapQuery, castFor, plainValue, readExpr, isSemicolonCsv, DUCKDB_VERSION, type SqlEngine, type SqlEngineFactory, type SqlColumn, type SqlRows } from "./engine";
