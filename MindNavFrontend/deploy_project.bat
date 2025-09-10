@echo off
setlocal
set PROJECT=angular-template

echo Running initial Python scripts...
python project-python-configration\angularEdit.py || (echo Error running angularEdit.py & pause & exit /b)
python project-python-configration\staticURL.py   || (echo Error running staticURL.py   & pause & exit /b)
python project-python-configration\URL.py         || (echo Error running URL.py         & pause & exit /b)
python project-python-configration\createSiteMap.py || (echo Error running createSiteMap.py & pause & exit /b)

echo Building the Angular project...
CALL ng build %PROJECT% --configuration production || (echo ng build failed & pause & exit /b)

REM NEW: generate explicit routes for Scully
python project-python-configration\generate_scully_routes.py || (echo Error generating Scully routes & pause & exit /b)

echo Running Scully to generate static pages...
CALL npx scully --project %PROJECT% --scanRoutes || (echo Scully failed & pause & exit /b)

echo Running deployment script...
python project-python-configration\deploy.py || (echo Error running deploy.py & pause & exit /b)

echo Deployment complete.
pause