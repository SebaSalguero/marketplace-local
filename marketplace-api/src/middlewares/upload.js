const multer = require("multer");

const {
    CloudinaryStorage
} = require("multer-storage-cloudinary");

const cloudinary =
    require("../../config/cloudinary");


console.log(
    "CLOUDINARY CONFIG:",
    cloudinary.config()
);


const storage =
    new CloudinaryStorage({

        cloudinary: cloudinary,

        params: {

            folder:
                "marketplace-local",

            allowed_formats: [
                "jpg",
                "jpeg",
                "png",
                "webp"
            ],

            resource_type:
                "image"

        }

    });


const upload =
    multer({

        storage: storage

    });


module.exports = upload;