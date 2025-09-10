import os
import json

# Load configuration from the JSON file
def load_config(config_file):
    try:
        with open(config_file, 'r', encoding='utf-8') as file:
            return json.load(file)
    except json.JSONDecodeError:
        print(f"Error decoding JSON in config file: {config_file}")
    except FileNotFoundError:
        print(f"Config file not found: {config_file}")
    except Exception as e:
        print(f"An error occurred while loading config file {config_file}: {e}")

# Configuration setup
config = load_config("src/config/config.json")
service_types = config.get("service_types", [])
current_project = config.get("current_project", "")
directory_path = config.get("projects", {}).get(current_project, {}).get("directory_path", "")
project_service_types = config.get("projects", {}).get(current_project, {}).get("service_types", [])

# Fixed values
output_directory = "src/app/routing"
base_url = "http://localhost:4200/"
route_component = "DetailsPageComponent"
route_resolver = "DetailsPageResolver"

# Function to find all JSON files
def find_json_files(directory,service_type):
    for root, dirs, files in os.walk(directory):
        for file in files:            
            if file == service_type+'.json':                
                yield os.path.join(root, file)

def extract_og_urls(json_file):
    try:
        with open(json_file, 'r', encoding='utf-8') as file:
            data = json.load(file)
            og_urls = []
            find_nested_keys(data, 'og:url', og_urls)
            return og_urls
    except json.JSONDecodeError:
        print(f"Error decoding JSON in file: {json_file}")
    except FileNotFoundError:
        print(f"File not found: {json_file}")
    except Exception as e:
        print(f"An error occurred while processing file {json_file}: {e}")

def find_nested_keys(data, target_key, results):
    if isinstance(data, dict):
        for key, value in data.items():
            if key == target_key:
                results.append(value)
            if isinstance(value, (dict, list)):
                find_nested_keys(value, target_key, results)
    elif isinstance(data, list):
        for item in data:
            if isinstance(item, (dict, list)):
                find_nested_keys(item, target_key, results)

def format_route(og_url):    
    if base_url in og_url:
        path = og_url[len(base_url):]
    else:
        path = og_url
    return f"{{ path: '{path}', component: {route_component}, resolve: {{ article: {route_resolver} }} }},"

def write_routes_to_file(routes, service_type):
    file_path = f"{output_directory}/{service_type}-routing.ts"
    with open(file_path, 'w', encoding='utf-8') as file:
        file.write(f"import {{ {route_component} }} from \"../pages/details-page/details-page.component\";\n")
        file.write(f"import {{ {route_resolver} }} from \"../pages/details-page/resolvers/detailsPageResolver\";\n\n")
        file.write(f"export const {service_type.replace('-', '_').title()}Routes = [\n")
        if service_type in project_service_types:
            for route in routes:
                sanitized_route = route.replace("http:/localhost:4200/", "")
                file.write(f"    {sanitized_route}\n")            
        file.write("];\n")
    print(f"Routes have been written to {file_path}")

for service_type in service_types:
    routes = []
    for json_file in find_json_files(directory_path,service_type):        
        og_urls = extract_og_urls(json_file)
        for og_url in og_urls:            
            if service_type.lower() in og_url.lower():
                route = format_route(og_url.lower())
                routes.append(route)
    write_routes_to_file(routes, service_type.lower())
