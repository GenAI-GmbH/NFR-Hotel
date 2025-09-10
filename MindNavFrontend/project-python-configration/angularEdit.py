import json
import shutil
import os


# Function to delete the dist folder
def delete_dist_folder(folder_path):
    if os.path.exists(folder_path):
        shutil.rmtree(folder_path)
        print(f"Deleted the folder: {folder_path}")
    else:
        print(f"No folder found at: {folder_path}")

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
current_project = config.get("current_project", "")

def update_angular_json(file_path):
    # Load the angular.json file
    with open(file_path, 'r') as file:
        angular_json = json.load(file)
    
    # Navigate to the specific key and update the value
    try:
        projects = angular_json.get("projects", {})
        project_config = projects.get("complex-website-frontend", {}).get("architect", {}).get("build", {}).get("options", {})
        if "assets" in project_config:
            # Update the assets field
            project_config["assets"] = ["src/favicon.ico", f"src/assets/{current_project}", "src/config"]
        
        # Save the updated angular.json file
        with open(file_path, 'w') as file:
            json.dump(angular_json, file, indent=2)
            print(f"Updated 'assets' field to: {project_config['assets']}")
    except KeyError as e:
        print(f"Error: Missing key in angular.json structure: {e}")

def update_ts_file(ts_file_path):
    # Load the TypeScript file and replace the projectName value
    try:
        with open(ts_file_path, 'r') as file:
            lines = file.readlines()
        
        with open(ts_file_path, 'w') as file:
            for line in lines:
                # Replace the projectName value
                if "projectName:" in line:
                    line = f"  projectName: '{current_project}',\n"
                file.write(line)
        print(f"Updated 'projectName' in {ts_file_path} to: {current_project}")
    except FileNotFoundError:
        print(f"Error: {ts_file_path} not found.")

# Set the variable and file paths
dist_folder_path = "dist"  # Path to your dist folder
angular_json_path = "angular.json"  # Path to your angular.json file
ts_file_path = "src/environments/environment.ts"  # Path to your environment.ts file

# Call the functions to update the files
delete_dist_folder(dist_folder_path)
update_angular_json(angular_json_path)
update_ts_file(ts_file_path)
