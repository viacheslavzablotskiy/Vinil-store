#!/bin/sh
name=$1
typeorm migration:create src/database/migrations/$1
