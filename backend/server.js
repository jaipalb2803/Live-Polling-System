const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

let poll = null;
let participants = [];
let chat = [];

io.on('connection', (socket) => {
  socket.on('join', ({ name, role }) => {
    participants.push({ id: socket.id, name, role });
    io.emit('participants', participants);
  });

  socket.on('create_poll', (data) => {
    poll = data;
    io.emit('poll', poll);
  });

  socket.on('answer_poll', (data) => {
    if (poll && poll.answers) {
      poll.answers.push(data);
      io.emit('poll', poll);
    }
  });

  socket.on('send_chat', (msg) => {
    chat.push(msg);
    io.emit('chat', chat);
  });

  socket.on('kick', (id) => {
    participants = participants.filter(p => p.id !== id);
    io.emit('participants', participants);
    io.to(id).emit('kicked');
  });

  socket.on('disconnect', () => {
    participants = participants.filter(p => p.id !== socket.id);
    io.emit('participants', participants);
  });
});

app.get('/', (req, res) => {
  res.send('Live Polling System Backend');
});

server.listen(4000, () => {
  console.log('Server running on port 4000');
});
