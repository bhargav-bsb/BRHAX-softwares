// server.js - Simple Node.js server
const http = require('http');
const fs = require('fs');
const path = require('path');

const server = http.createServer((req, res) => {
    // Enable CORS
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    
    // Handle preflight requests
    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }
    
    // Handle POST requests to /submit
    if (req.method === 'POST' && req.url === '/submit') {
        let body = '';
        
        req.on('data', chunk => {
            body += chunk.toString();
        });
        
        req.on('end', () => {
            try {
                const data = JSON.parse(body);
                
                // Create folder if doesn't exist
                const folderPath = path.join(__dirname, 'projects');
                if (!fs.existsSync(folderPath)) {
                    fs.mkdirSync(folderPath);
                }
                
                // Create filename
                const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
                const filename = `project-${timestamp}.json`;
                const filepath = path.join(folderPath, filename);
                
                // Save to file
                fs.writeFileSync(filepath, JSON.stringify(data, null, 2));
                
                // Log to console
                console.log('\n🎉 NEW PROJECT RECEIVED!');
                console.log('=======================');
                console.log(`Project: ${data.projectName}`);
                console.log(`Type: ${data.websiteType}`);
                console.log(`Email: ${data.email}`);
                console.log(`Time: ${data.submittedAt}`);
                console.log(`Saved to: ${filepath}`);
                console.log('=======================\n');
                
                // Send response
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ 
                    success: true, 
                    message: 'Project saved successfully!' 
                }));
                
            } catch (error) {
                console.error('Error:', error);
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Failed to save project' }));
            }
        });
    } else {
        // Handle other routes
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Not found' }));
    }
});

const PORT = 3000;
server.listen(PORT, () => {
    console.log(`✅ Server running at http://localhost:${PORT}`);
    console.log(`📁 Projects will be saved to: ${path.join(__dirname, 'projects')}`);
    console.log('📡 Ready to receive project data!');
});