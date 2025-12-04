#!/bin/bash

echo "Starting PPRA Tender Monitor..."
echo ""
echo "Starting backend server..."
npm run dev &
BACKEND_PID=$!

sleep 3

echo ""
echo "Starting frontend client..."
cd client && npm start &
FRONTEND_PID=$!

echo ""
echo "Both servers are starting..."
echo "Backend: http://localhost:5000"
echo "Frontend: http://localhost:3000"
echo ""
echo "Press Ctrl+C to stop both servers"

# Wait for user interrupt
trap "kill $BACKEND_PID $FRONTEND_PID; exit" INT
wait

