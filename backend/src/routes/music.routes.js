const express = require("express")
const musicController = require("../controllers/music.controller")
const multer = require("multer")
const router = express.Router()

const upload = multer({
    storage : multer.memoryStorage(),
    limits : {
        fileSize : 5 * 1024 * 1024 // 5MB
    }
})

router.post("/upload", upload.single("music"), musicController.createMusic)
router.post("/albums", musicController.createAlbum)

module.exports  = router 
