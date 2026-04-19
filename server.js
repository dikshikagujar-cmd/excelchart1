const express = require('express');
const multer = require('multer');
const xlsx = require('xlsx');
const cors = require('cors');
const path = require('path');

const app = express();
const upload = multer({ dest: 'uploads/' }); // Files will land in this folder

app.use(cors());
app.use(express.static('public')); // This serves your HTML file automatically

// The "Route" - This is where the frontend sends the file
app.post('/upload', upload.single('excelFile'), (req, res) => {
    try {
        // 1. Read the file from the uploads folder
        const workbook = xlsx.readFile(req.file.path);
        
        // 2. Get the first sheet
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        
        // 3. Convert sheet to JSON
        const data = xlsx.utils.sheet_to_json(sheet);

        // 4. Send the data back to the browser
        res.json({ data });
    } catch (error) {
        res.status(500).json({ error: "Failed to process the Excel file." });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`✅ Server is running! View it at: http://localhost:${PORT}`);
});

function renderChart(jsonData) {
    const ctx = document.getElementById('myChart').getContext('2d');

    if (jsonData.length === 0) return alert("Excel file is empty!");

    // 1. Get the keys (column headers) automatically
    const columns = Object.keys(jsonData[0]); 
    const firstCol = columns[0]; // Usually the name/label
    const secondCol = columns[1]; // Usually the number/value

    // 2. Map the data using these dynamic keys
    const labels = jsonData.map(row => row[firstCol]);
    const values = jsonData.map(row => row[secondCol]);

    if (myChart) myChart.destroy();

    myChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: `Data: ${secondCol} vs ${firstCol}`, // Auto-names the legend
                data: values,
                backgroundColor: 'rgba(75, 192, 192, 0.6)',
                borderColor: 'rgba(75, 192, 192, 1)',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: { beginAtZero: true }
            }
        }
    });
}
