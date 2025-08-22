const express = require('express');
const multer = require('multer');
const csv = require('csv-parser');
const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');
const { validationResult } = require('express-validator');
const List = require('../models/List');
const Agent = require('../models/Agent');
const auth = require('../middleware/auth');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    const allowedExtensions = ['.csv', '.xlsx', '.xls'];
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (allowedExtensions.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only CSV, XLSX, and XLS files are allowed.'), false);
    }
  },
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

// Upload and distribute CSV/Excel file
router.post('/upload', auth, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const filePath = req.file.path;
    const fileExtension = path.extname(req.file.originalname).toLowerCase();
    let data = [];

    // Parse file based on extension
    if (fileExtension === '.csv') {
      // Parse CSV (delimiter sniffing, case-insensitive, flexible headers)
      const sniffSample = fs.readFileSync(filePath, { encoding: 'utf8' }).split(/\r?\n/, 1)[0] || '';
      const candidates = [',', ';', '\t', '|'];
      const delimiter = candidates.reduce((best, cand) => {
        const count = (sniffSample.match(new RegExp(cand.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&'), 'g')) || []).length;
        return count > best.count ? { char: cand, count } : best;
      }, { char: ',', count: -1 }).char;

      const results = [];
      await new Promise((resolve, reject) => {
        fs.createReadStream(filePath)
          .pipe(csv({
            separator: delimiter,
            mapHeaders: ({ header }) => {
              const clean = String(header || '').replace(/^\ufeff/, ''); // strip BOM
              return clean
                .toLowerCase()
                .replace(/[^a-z0-9]/g, ''); // remove non-alphanumerics (spaces, _, -, etc.)
            }
          }))
          .on('data', (row) => {
            // Normalize possible header names
            const firstName = row.firstname || row.first || row.name;
            const phone = row.phone || row.mobilenumber || row.mobile || row.phonenumber || row.contact || row.number || row.mobileno || row.contactno || row.primaryphone || row.phoneno || row.mobilephone || row.contactnumber || row.id || row.identifier || row.userid;
            const notes = row.notes || row.note || row.remarks || row.comment || row.city || row.score || row.age || '';

            if (firstName && phone) {
              results.push({
                firstName: String(firstName).trim(),
                phone: String(phone).trim(),
                notes: String(notes || '').trim()
              });
            }
          })
          .on('end', () => resolve())
          .on('error', (error) => reject(error));
      });
      data = results;
    } else if (fileExtension === '.xlsx' || fileExtension === '.xls') {
      // Parse Excel (case-insensitive, flexible headers)
      const workbook = XLSX.readFile(filePath);
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

      data = jsonData.map(originalRow => {
        // Normalize keys
        const row = {};
        Object.keys(originalRow || {}).forEach((key) => {
          const norm = String(key)
            .toLowerCase()
            .replace(/[^a-z0-9]/g, '');
          row[norm] = originalRow[key];
        });

        const firstName = row.firstname || row.first || row.name;
        const phone = row.phone || row.mobilenumber || row.mobile || row.phonenumber || row.contact || row.number || row.mobileno || row.contactno || row.primaryphone || row.phoneno || row.mobilephone || row.contactnumber || row.id || row.identifier || row.userid;
        const notes = row.notes || row.note || row.remarks || row.comment || row.city || row.score || row.age || '';

        return {
          firstName: firstName ? String(firstName).trim() : '',
          phone: phone ? String(phone).trim() : '',
          notes: String(notes || '').trim()
        };
      }).filter(item => item.firstName && item.phone);
    }

    if (data.length === 0) {
      // Clean up uploaded file
      fs.unlinkSync(filePath);
      return res.status(400).json({ message: 'No valid data found in file' });
    }

    // Get all active agents (ensure exactly 5 if possible)
    let agents = await Agent.find({ isActive: true }).limit(5);
    if (agents.length === 0) {
      // Clean up uploaded file
      fs.unlinkSync(filePath);
      return res.status(400).json({ message: 'No active agents found. Please create agents first.' });
    }

    // If more than 5 active agents exist, take the first 5 for equal distribution per spec
    if (agents.length > 5) {
      agents = agents.slice(0, 5);
    }
    if (agents.length === 0) {
      // Clean up uploaded file
      fs.unlinkSync(filePath);
      return res.status(400).json({ message: 'No active agents found. Please create agents first.' });
    }

    // Distribute data among agents
    const distributedData = [];
    const itemsPerAgent = Math.floor(data.length / agents.length);
    const remainingItems = data.length % agents.length;

    let dataIndex = 0;
    agents.forEach((agent, agentIndex) => {
      const itemsForThisAgent = itemsPerAgent + (agentIndex < remainingItems ? 1 : 0);
      
      for (let i = 0; i < itemsForThisAgent && dataIndex < data.length; i++) {
        distributedData.push({
          ...data[dataIndex],
          agentId: agent._id,
          fileName: req.file.originalname
        });
        dataIndex++;
      }
    });

    // Save distributed data to database
    const savedLists = await List.insertMany(distributedData);

    // Clean up uploaded file
    fs.unlinkSync(filePath);

    res.json({
      message: 'File uploaded and distributed successfully',
      totalItems: data.length,
      distributedItems: savedLists.length,
      agentsCount: agents.length,
      fileName: req.file.originalname
    });

  } catch (error) {
    console.error('Upload error:', error);
    
    // Clean up uploaded file if it exists
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    
    res.status(500).json({ 
      message: error.message || 'Error processing file' 
    });
  }
});

// Get all distributed lists
router.get('/', auth, async (req, res) => {
  try {
    const lists = await List.find()
      .populate('agentId', 'name email mobile')
      .sort({ uploadDate: -1 });
    
    res.json(lists);
  } catch (error) {
    console.error('Get lists error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get lists by agent
router.get('/agent/:agentId', auth, async (req, res) => {
  try {
    const lists = await List.find({ agentId: req.params.agentId })
      .populate('agentId', 'name email mobile')
      .sort({ uploadDate: -1 });
    
    res.json(lists);
  } catch (error) {
    console.error('Get agent lists error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get distribution summary
router.get('/summary', auth, async (req, res) => {
  try {
    const summary = await List.aggregate([
      {
        $lookup: {
          from: 'agents',
          localField: 'agentId',
          foreignField: '_id',
          as: 'agent'
        }
      },
      {
        $group: {
          _id: '$agentId',
          agentName: { $first: '$agent.name' },
          count: { $sum: 1 },
          files: { $addToSet: '$fileName' }
        }
      },
      {
        $project: {
          agentName: { $arrayElemAt: ['$agentName', 0] },
          count: 1,
          files: 1
        }
      }
    ]);

    res.json(summary);
  } catch (error) {
    console.error('Get summary error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete list item
router.delete('/:id', auth, async (req, res) => {
  try {
    const list = await List.findByIdAndDelete(req.params.id);
    if (!list) {
      return res.status(404).json({ message: 'List item not found' });
    }

    res.json({ message: 'List item deleted successfully' });
  } catch (error) {
    console.error('Delete list error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
