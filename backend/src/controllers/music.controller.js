const musicModel = require("../models/music.schema")
const albumModel = require("../models/album.schema")
const { uploadFile } = require("../services/storage.service")
const jwt = require("jsonwebtoken")

async function createMusic(req, res) {
    const authHeader = req.headers.authorization;
    const token = req.cookies.token || (authHeader && authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : null);

    if (!token) {
        return res.status(401).json({
            message: "Unauthorized: No token provided"
        })
    }

    let decoded;
    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET)

        if (decoded.role !== "artist") {
            return res.status(401).json({
                message: "You have to access to music creation"
            })

        }

    } catch (err) {
        return res.status(401).json({
            message: `Unauthorized: ${err.message}`
        })
    }

    const {title} = req.body;
    const file = req.file;

    const result = await uploadFile(file.buffer.toString('base64'))

    const music = await musicModel.create({
        uri : result.url,
        title, 
        artist : decoded.id,
    })

    res.status(201).json({
        message : "Music created successfully",
        music : {
            id : music._id,
            uri : music.uri,
            title : music.title,
            artist : music.artist
        }
    })
}

async function createAlbum(req, res) {
    const token = req.cookies.token;

    if(!token){
        return res.status(401).json({
            message : "Unauthorized: No token provided"
        })
    }

    try{
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (decoded.role !== "artist") {
            return res.status(401).json({
                message: "You have to access to album creation"
            })
        }

        const {title , musics} = req.body;

        const album = await albumModel.create({
            title,
            artist : decoded.id,
            musics : musics
        })

        res.status(201).json({
            message : "Album created successfully",
            album : {
                id : album._id,
                title : album.title,
                artist : album.artist,
                musics : album.musics
            }
        })
    } catch (err) {
        return res.status(401).json({
            message: `Unauthorized: ${err.message}`
        })
    }
}


module.exports = {
    createMusic , 
    createAlbum
}