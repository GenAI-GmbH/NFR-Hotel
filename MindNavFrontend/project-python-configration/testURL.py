import requests
import xml.etree.ElementTree as ET

# Path to the sitemap file
sitemap_file_path = 'sitemap.xml'

# Function to parse the sitemap and extract URLs
def get_urls_from_sitemap(file_path):
    urls = []
    try:
        tree = ET.parse(file_path)
        root = tree.getroot()
        
        # Namespace for the sitemap XML format
        namespace = {'ns': 'http://www.sitemaps.org/schemas/sitemap/0.9'}
        
        # Find all <loc> tags and extract the URLs
        for url in root.findall('ns:url/ns:loc', namespace):
            urls.append(url.text)
    except ET.ParseError:
        print("Error parsing the sitemap XML file.")
    except FileNotFoundError:
        print(f"Sitemap file not found: {file_path}")
    return urls

# Extract URLs from the sitemap
urls = get_urls_from_sitemap(sitemap_file_path)

# Track failed URLs
failed_urls = []

# Check each URL's status
for url in urls:
    try:
        response = requests.get(url)
        if response.status_code == 200:
            print(f"{url} - OK")
        else:
            print(f"{url} - {response.status_code} Error")
            failed_urls.append(url)
    except requests.exceptions.RequestException as e:
        print(f"{url} - Failed to connect. Error: {e}")
        failed_urls.append(url)

# Print a summary of any failed URLs
if failed_urls:
    print("\nWarning: The following URLs failed to connect or returned an error:")
    for failed_url in failed_urls:
        print(f" - {failed_url}")
else:
    print("\nAll URLs checked successfully.")
