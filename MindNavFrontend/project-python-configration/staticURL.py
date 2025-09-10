import json

# Paths to configuration and output files
config_file_path = 'src/config/config.json'
output_file_path = 'src/app/routing/static-content-routing.ts'

# Load the main configuration file to get the headerPath
def load_config(config_path):
    try:
        with open(config_path, 'r', encoding='utf-8') as file:
            config_data = json.load(file)
            return config_data
    except FileNotFoundError:
        print(f"Config file not found: {config_path}")
        return None
    except json.JSONDecodeError:
        print(f"Error decoding JSON in config file: {config_path}")
        return None

# Load JSON data from the specified file
def load_json_data(file_path):
    try:
        with open(file_path, 'r', encoding='utf-8') as file:
            data = json.load(file)
            return data
    except FileNotFoundError:
        print(f"File not found: {file_path}")
        return None
    except json.JSONDecodeError:
        print(f"Error decoding JSON in file: {file_path}")
        return None

# Define the mapping for each tab route to its specific component and resolver
route_mapping = {
    "/home": {"component": "HomeComponent", "resolver": "HomeResolver", "resolver_name": "homeData"},
    "/about": {"component": "AboutComponent", "resolver": "AboutUsResolver", "resolver_name": "aboutData"},
    "/services": {"component": "ServicesComponent", "resolver": "ServiceResolver", "resolver_name": "serviceData"},
    "/pricing": {"component": "PricingComponent", "resolver": "PricingResolver", "resolver_name": "pricingData"},
    "/articaleTable": {"component": "ArticaleTableComponent", "resolver": "ArticleResolver", "resolver_name": "article"},
    "/contact": {"component": "ContactComponent", "resolver": None, "resolver_name": None},
    "/policy": {"component": "PolicyPageComponent", "resolver": None, "resolver_name": None},
    # 🆕 Add these:
    "/teacher": {"component": "TeacherPageComponent", "resolver": "TeacherResolver", "resolver_name": "teacherData"},
    "/custom": {"component": "CustomWebsiteComponent", "resolver": "CustomResolver", "resolver_name": "customData"},
    "/info": {"component": "InfoPageComponent", "resolver": "InfoResolver", "resolver_name": "infoData"}
}

def format_route(language, tab_route):
    path = f"{language}{tab_route}"
    route_info = route_mapping.get(tab_route, {})

    if route_info:
        component = route_info["component"]
        resolver = route_info["resolver"]
        resolver_name = route_info["resolver_name"]

        if resolver:
            return f"{{ path: '{path}', component: {component}, resolve: {{ {resolver_name}: {resolver} }} }},"
        else:
            return f"{{ path: '{path}', component: {component} }},"
    else:
        print(f"Warning: No route mapping found for {tab_route}")
        return None

def write_routes_to_file(routes, file_path):
    with open(file_path, 'w', encoding='utf-8') as file:
        # Static content components
        file.write("import { HomeComponent } from '../pages/home-page/home.component';\n")
        file.write("import { AboutComponent } from '../pages/about-page/about.component';\n")
        file.write("import { ServicesComponent } from '../pages/services-page/services.component';\n")
        file.write("import { PricingComponent } from '../pages/pricing-page/pricing.component';\n")
        file.write("import { ContactComponent } from '../pages/contact-page/contact.component';\n")
        file.write("import { PolicyPageComponent } from '../pages/policy-page/policy-page.component';\n")
        file.write("import { ArticaleTableComponent } from '../pages/articale-table/articale-table.component';\n")
        file.write("import { TeacherPageComponent } from '../pages/teacher-page/teacher-page.component';\n")
        file.write("import { CustomWebsiteComponent } from '../pages/custom-website/custom-website.component';\n")
        file.write("import { InfoPageComponent } from '../pages/info-page/info-page.component';\n\n")

        # Resolvers
        file.write("import { HomeResolver } from '../pages/home-page/resolvers/home.resolver';\n")
        file.write("import { AboutUsResolver } from '../pages/about-page/resolvers/about-us.resolver';\n")
        file.write("import { ServiceResolver } from '../pages/services-page/resolvers/services.resolver';\n")
        file.write("import { PricingResolver } from '../pages/pricing-page/resolvers/pricing.resolver';\n")
        file.write("import { ArticleResolver } from '../pages/articale-table/resolvers/articlePageResolver';\n")
        file.write("import { TeacherResolver } from '../pages/teacher-page/resolvers/teacher.resolver';\n")
        file.write("import { CustomResolver } from '../pages/custom-website/resolvers/custom.resolver';\n")
        file.write("import { InfoResolver } from '../pages/info-page/resolvers/teacher.resolver';\n\n")

        # Start writing the route definitions
        file.write("export const StaticContentRoutes = [\n")

        for route in routes:
            if route:
                file.write(f"    {route}\n")

        # Add explicit policy route fallback per language (if not already included)
        languages = data.get("languages", [])
        for language in languages:
            lang_value = language.get("value")
            policy_route = f"    {{ path: '{lang_value}/policy', component: PolicyPageComponent }},\n"
            file.write(policy_route)

        file.write("];\n")


def generate_routes(data):
    routes = []
    if data:
        tabs = data.get("tabs", [])
        languages = data.get("languages", [])
        
        for lang in languages:
            lang_value = lang.get("value")
            for tab in tabs:
                tab_route = tab.get("route")
                route = format_route(lang_value, tab_route)
                if route:
                    routes.append(route)
                children = tab.get("children",[])
                if children:
                    for child in children:
                        child_route = child.get("route")
                        childroute = format_route(lang_value, child_route)
                        if childroute:
                            routes.append(childroute)

    return routes

# Load configuration to get the headerPath
config_data = load_config(config_file_path)
if config_data:
    current_project = config_data.get("current_project", "")
    json_file_path = config_data.get("projects", {}).get(current_project, {}).get("headerPath", "")

# Load JSON data from the headerPath
data = load_json_data(json_file_path)

# Generate and write routes if data was loaded successfully
if data:
    routes = generate_routes(data)
    write_routes_to_file(routes, output_file_path)
    print(f"Routes have been written to {output_file_path}")
