// 1. CARGA DE CONFIGURACIÓN
require('dotenv').config(); 
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

// 2. MIDDLEWARES
app.use(cors()); // En producción, esto permite que tu app Android se conecte sin problemas
app.use(express.json()); 

// 3. CONEXIÓN A MONGODB ATLAS
// IMPORTANTE: En Render deberás configurar la "Environment Variable" llamada MONGO_URI
const mongoURI = process.env.MONGO_URI;

mongoose.connect(mongoURI)
    .then(() => console.log("✅ Conexión establecida con MongoDB Atlas"))
    .catch(err => {
        console.error("❌ Error de conexión:", err.message);
    });

// 4. DEFINICIÓN DEL ESQUEMA
const EntradaSchema = new mongoose.Schema({
    texto_dictado: { type: String, required: true },
    distancia_km: { type: Number, required: true },
    tiempo_min: { type: Number, required: true },
    atleta: { type: String, default: "Anadalai Morales" }, 
    fecha: { type: Date, default: Date.now }
});

const Entrada = mongoose.model('Entrada', EntradaSchema);

// 5. RUTAS DE LA API

// --- GUARDAR ---
app.post('/api/entrenamientos', async (req, res) => {
    try {
        const nuevaEntrada = new Entrada(req.body);
        await nuevaEntrada.save();
        res.status(201).json({ mensaje: "Guardado" });
    } catch (error) {
        res.status(500).json({ error: "Error al guardar" });
    }
});

// --- CONSULTAR ---
app.get('/api/entrenamientos', async (req, res) => {
    try {
        const historial = await Entrada.find().sort({ fecha: 1 });
        res.status(200).json(historial);
    } catch (error) {
        res.status(500).json({ error: "Error al obtener datos" });
    }
});

// --- ELIMINAR (Nueva ruta para tu ventana de detalle) ---
app.delete('/api/entrenamientos/:id', async (req, res) => {
    try {
        await Entrada.findByIdAndDelete(req.params.id);
        res.status(200).json({ mensaje: "Eliminado correctamente" });
    } catch (error) {
        res.status(500).json({ error: "Error al eliminar" });
    }
});

// --- EDITAR (Nueva ruta para actualizar datos) ---
app.put('/api/entrenamientos/:id', async (req, res) => {
    try {
        const actualizado = await Entrada.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.status(200).json(actualizado);
    } catch (error) {
        res.status(500).json({ error: "Error al actualizar" });
    }
});

// 6. INICIO DEL SERVIDOR (Ajustado para Render)
const PORT = process.env.PORT || 3000;

// En Render NO debes poner la IP fija '192.168.1.70', simplemente PORT
app.listen(PORT, '0.0.0.0', () => { 
    console.log(`🚀 Servidor global activo en puerto ${PORT}`);
});