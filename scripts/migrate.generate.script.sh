#!/bin/sh
name=$1
typeorm migration:generate -d dist/database/typeorm.config.js src/database/migrations/$1