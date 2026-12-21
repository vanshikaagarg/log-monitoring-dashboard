
import { useState,useEffect } from "react";
import "./App.css";
import { io } from "socket.io-client";



function App() {
  const [message, setMessage] = useState("");
  const [severity, setSeverity] = useState("INFO");
  const [logs, setLogs] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

useEffect(() => {
  const fetchLogs = async () => {
    try {
      setLoading(true);

      const response = await fetch("https://log-monitoring-dashboard-pqy0.onrender.com/api/logs");

      if (!response.ok) {
        throw new Error("Failed to fetch logs");
      }

      const data = await response.json();
      setLogs(data);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  fetchLogs();
}, []);

  const handleAddLog = async () => {
  if (!message.trim()) return;

  try {
    const response = await fetch("https://log-monitoring-dashboard-pqy0.onrender.com/api/logs", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ message, severity })
    });

    if (!response.ok) {
      throw new Error("Failed to add log");
    }

    await response.json();

setMessage("");
setError("");
  } catch (error) {
    setError(error.message);
  }
};

  const filteredLogs = logs.filter((log) => {
    const matchesSearch = log.message
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesFilter =
      filter === "ALL" || log.severity === filter;

    return matchesSearch && matchesFilter;
  });
useEffect(() => {
  const socket = io("https://log-monitoring-dashboard-pqy0.onrender.com");

  socket.on("newLog", (newLog) => {
    setLogs((previousLogs) => {
      if (previousLogs.some((log) => log.id === newLog.id)) {
        return previousLogs;
      }

      return [newLog, ...previousLogs];
    });
  });

  return () => {
    socket.off("newLog");
    socket.disconnect();
  };
}, []);

  return (
    <div className="container">
      <h1>Log Monitoring Dashboard</h1>

      <div className="form">
        <input
          type="text"
          placeholder="Enter log message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />

        <select
          value={severity}
          onChange={(e) => setSeverity(e.target.value)}
        >
          <option value="INFO">INFO</option>
          <option value="WARNING">WARNING</option>
          <option value="ERROR">ERROR</option>
        </select>

        <button onClick={handleAddLog}>Add Log</button>
      </div>

      <input
        type="text"
        placeholder="Search logs..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {loading && <p>Loading logs...</p>}
{error && <p>{error}</p>}

      <div className="filters">
      
        {["ALL", "INFO", "WARNING", "ERROR"].map((item) => (
          <button key={item} onClick={() => setFilter(item)}>
            {item}
          </button>
        ))}
      </div>

      <div>
        {filteredLogs.map((log) => (
          <div className="log" key={log.id}>
            <strong>{log.severity}</strong>
            <span>{log.message}</span>
          </div>
        ))}
      </div>
    </div>

    
  );
}

export default App;
