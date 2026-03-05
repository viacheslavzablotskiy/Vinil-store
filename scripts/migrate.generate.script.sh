#!/bin/sh
name=$1
typeorm migration:generate -d dist/src/database/typeorm.config.js src/database/migrations/$1