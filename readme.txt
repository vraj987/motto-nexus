local
<IfModule mod_rewrite.c>
    RewriteEngine On
    RewriteBase /motto_project/build_1/

    # Prevent loop on index.html itself
    RewriteRule ^index\.html$ - [L]

    # Skip real files, dirs, symlinks
    RewriteCond %{REQUEST_FILENAME} !-f
    RewriteCond %{REQUEST_FILENAME} !-d
    RewriteCond %{REQUEST_FILENAME} !-l

    # Rewrite everything else to /index.html with full path
    RewriteRule . /motto_project/build_1/index.html [L]
</IfModule>

live
<IfModule mod_rewrite.c>
    RewriteEngine On
    RewriteBase /

    RewriteRule ^index\.html$ - [L]

    RewriteCond %{REQUEST_FILENAME} !-f
    RewriteCond %{REQUEST_FILENAME} !-d
    RewriteCond %{REQUEST_FILENAME} !-l

    RewriteRule . /index.html [L]
</IfModule>