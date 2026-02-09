"use client";

import { useEffect, useState } from "react";
import { ref, onValue, off } from "firebase/database";
import { database } from "@/lib/firebase";

const LiveTracker = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const dbRef = ref(database, 'counter');

    const unsubscribe = onValue(dbRef, (snapshot) => {
      const val = snapshot.val();
      console.log("Data received from Firebase:", val);
      
      if (val) {
        setData(val);
      } else {
        console.log("Data is null");
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []); 

  if (loading) return <p className="p-4">Connecting...</p>;
  if (!data) return <p className="p-4">No data found in 'counter' node.</p>;

  return (
    <div className="p-4 border rounded shadow-md bg-white max-w-sm m-4">
      <h2 className="text-xl font-bold mb-4">🔥 Real-Time Counter</h2>
      
      <div className="space-y-2">
        <p className="text-2xl">
          <strong>Count:</strong> {data.count}
        </p>
        <p className="text-gray-500">
          <strong>Timestamp:</strong> {data.timestamp}
        </p>
        <p className="text-xs text-gray-400">
           Last Update: {new Date(data.timestamp * 1000).toLocaleTimeString()}
        </p>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <span className="relative flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
        </span>
        <span className="text-sm text-green-600 font-medium">Live Connection Active</span>
      </div>
    </div>
  );
};

export default LiveTracker;