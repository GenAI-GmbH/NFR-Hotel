@echo off
call ng build --configuration production
call npx scully --project complex-website-frontend --scanRoutes
