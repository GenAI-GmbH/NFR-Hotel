import os
import json
from ftplib import FTP
import ftplib

# Paths to the JSON configuration files
domain_config_path = 'src/config/config.json'
sitemap_file_path = 'sitemap.xml'

# Load the domain configuration file to get the domain name
with open(domain_config_path, 'r') as f:    
    config = json.load(f)
    current_project = config.get("current_project","")
    ftp_user = config.get("projects",{}).get(current_project,{}).get("ftp_user","")
    ftp_host = config.get("cloud_hostinger",{}).get("ftp_host",{})    
    ftp_pass = config.get("cloud_hostinger",{}).get("ftp_pass",{})

# Local directory to upload
local_directory = 'dist/static'
remote_directory = ''  # Change to your desired directory on the FTP server

def upload_directory(ftp, path, remote_path, skip_assets=False):
    # Calculate relative path
    rel_path = os.path.relpath(path, local_directory)
    remote_full_path = os.path.join(remote_path, rel_path).replace("\\", "/")

    # Walk through files and directories
    for root, dirs, files in os.walk(path):
        # Skip "assets" directory if requested
        if skip_assets and os.path.basename(root) == "assets":
            print("⏭ Skipping assets folder...")
            dirs[:] = []  # don’t go deeper into assets
            continue

        # Ensure remote directory exists
        rel_subdir = os.path.relpath(root, local_directory)
        remote_subdir = os.path.join(remote_path, rel_subdir).replace("\\", "/")
        try:
            ftp.mkd(remote_subdir)
        except Exception:
            pass

        # Upload files
        for filename in files:
            filepath = os.path.join(root, filename)
            remote_filepath = os.path.join(remote_path, os.path.relpath(filepath, local_directory)).replace("\\", "/")
            with open(filepath, 'rb') as file:
                try:
                    ftp.storbinary(f'STOR {remote_filepath}', file)
                    print(f'Uploaded: {remote_filepath}')
                except ftplib.error_perm as e:
                    if '550' in str(e) and '.in.' in str(e):
                        print(f'Skipped (temp conflict): {remote_filepath}')
                    else:
                        raise


def upload_file(ftp, local_file_path, remote_file_path):
    """Upload a single file to the specified remote path."""
    with open(local_file_path, 'rb') as file:
        ftp.storbinary(f'STOR {remote_file_path}', file)
        print(f'Uploaded: {remote_file_path}')


# Connect to FTP server
ftp = FTP(ftp_host, timeout=6000)
ftp.login(ftp_user, ftp_pass)

# Ask user whether to upload assets
answer = input("Do you want to upload the assets folder? (yes/no): ").strip().lower()
skip_assets = (answer != "yes")

# Upload the directory (with or without assets)
upload_directory(ftp, local_directory, remote_directory, skip_assets=skip_assets)

# Upload the sitemap.xml file separately
upload_file(ftp, sitemap_file_path, 'sitemap.xml')

# Close the FTP connection
ftp.quit()
print("✅ Upload complete.")
