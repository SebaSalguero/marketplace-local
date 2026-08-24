const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const www = path.join(root, "www");

const folders = ["assets", "css", "js"];

// Archivos HTML del frontend principal
const htmlFiles = fs
    .readdirSync(root)
    .filter(file => file.endsWith(".html"));

function removeDirectoryContents(directory) {
    if (!fs.existsSync(directory)) {
        fs.mkdirSync(directory, { recursive: true });
        return;
    }

    for (const item of fs.readdirSync(directory)) {
        const itemPath = path.join(directory, item);

        fs.rmSync(itemPath, {
            recursive: true,
            force: true
        });
    }
}

function copyDirectory(source, destination) {
    fs.cpSync(source, destination, {
        recursive: true,
        force: true
    });
}

// Crear www si no existe
fs.mkdirSync(www, { recursive: true });

// Limpiar solamente el contenido generado de www
for (const folder of folders) {
    const target = path.join(www, folder);

    removeDirectoryContents(target);

    copyDirectory(
        path.join(root, folder),
        target
    );
}

// Eliminar HTML anteriores de www
for (const file of fs.readdirSync(www)) {
    if (file.endsWith(".html")) {
        fs.rmSync(path.join(www, file), {
            force: true
        });
    }
}

// Copiar HTML actuales
for (const file of htmlFiles) {
    fs.copyFileSync(
        path.join(root, file),
        path.join(www, file)
    );
}

console.log("Frontend sincronizado correctamente con www.");