import os
import re
import json
import xml.etree.ElementTree as ET

# Directory where the TypeScript files are located
directory = 'src/app/routing'
# Path to the JSON configuration file
config_path = 'src/config/config.json'
# Path for the output sitemap file
sitemap_path = 'sitemap.xml'

# Regex pattern to match 'path' values in the TypeScript files
path_pattern = re.compile(r"path:\s*'([^']+)'")

def get_domain_name_from_config(config_path):
    with open(config_path, 'r', encoding='utf-8') as config_file:
        config_data = json.load(config_file)
        return config_data.get("domainName", "")

def extract_paths_from_ts_files(directory, domain_name):
    all_paths = []
    
    for filename in os.listdir(directory):
        if filename.endswith('.ts'):
            filepath = os.path.join(directory, filename)
            with open(filepath, 'r', encoding='utf-8') as file:
                for line in file:
                    # Search for path patterns in each line
                    match = path_pattern.search(line)
                    if match:
                        # Extract the path value and prepend the domain name
                        full_path = domain_name + match.group(1)
                        all_paths.append(full_path)
    
    return all_paths

def create_sitemap_xml(paths, sitemap_path):
    # Create the root of the XML structure
    urlset = ET.Element('urlset', xmlns="http://www.sitemaps.org/schemas/sitemap/0.9")
    
    # Add each path as a <url> element with <loc>, <changefreq>, and <priority>
    for path in paths:
        url = ET.SubElement(urlset, 'url')
        loc = ET.SubElement(url, 'loc')
        loc.text = path
        changefreq = ET.SubElement(url, 'changefreq')
        changefreq.text = 'monthly'
        priority = ET.SubElement(url, 'priority')
        priority.text = '0.8'
    
    # Write the XML to file
    tree = ET.ElementTree(urlset)
    with open(sitemap_path, 'wb') as f:
        tree.write(f, encoding='utf-8', xml_declaration=True)
    print(f"Sitemap generated at {sitemap_path}")

# Get the domain name from the config file
domain_name = get_domain_name_from_config(config_path)
# Extract paths with the domain name prepended
paths = extract_paths_from_ts_files(directory, domain_name)
# Create the sitemap XML file
create_sitemap_xml(paths, sitemap_path)
