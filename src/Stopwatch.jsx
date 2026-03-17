import React, { useState, useRef, useEffect } from "react";


function Stopwatch() {

  const [isRunning, setIsRunning] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);

  const [laps, setLaps] = useState(() => {
    const saved = localStorage.getItem("laps");
    return saved ? JSON.parse(saved) : [];
  });

  const [lastLapTime, setLastLapTime] = useState(0);

  const intervalRef = useRef(null);
  const startTimeRef = useRef(0);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setElapsedTime(Date.now() - startTimeRef.current);
      }, 10);
    }

    return () => clearInterval(intervalRef.current);
  }, [isRunning]);

  useEffect(() => {
    localStorage.setItem("laps", JSON.stringify(laps));
  }, [laps]);

  function start() {

    if (elapsedTime === 0) {
      setLastLapTime(0);
    }

    setIsRunning(true);
    startTimeRef.current = Date.now() - elapsedTime;
  }

  function stop() {
    setIsRunning(false);
  }

  function reset() {
    setIsRunning(false);
    setElapsedTime(0);
  }

  function clearHistory() {
    setLaps([]);
    setLastLapTime(0);
    localStorage.removeItem("laps");
  }

  function addLap() {

    if (elapsedTime === 0) return;

    const lapTime = elapsedTime - lastLapTime;

    const now = new Date();

    const lapData = {
      lapTime,
      totalTime: elapsedTime,
      date: now.toLocaleDateString(),
      time: now.toLocaleTimeString()
    };

    setLaps(prev => [...prev, lapData]);
    setLastLapTime(elapsedTime);
  }

  function formatTime(time) {

    let hours = Math.floor(time / (1000 * 60 * 60));
    let minutes = Math.floor((time / (1000 * 60)) % 60);
    let seconds = Math.floor((time / 1000) % 60);
    let milliseconds = Math.floor((time % 1000) / 10);

    hours = String(hours).padStart(2,"0");
    minutes = String(minutes).padStart(2,"0");
    seconds = String(seconds).padStart(2,"0");
    milliseconds = String(milliseconds).padStart(2,"0");

    return `${hours}:${minutes}:${seconds}:${milliseconds}`;
  }

  const fastest = laps.length ? Math.min(...laps.map(l => l.lapTime)) : null;
  const slowest = laps.length ? Math.max(...laps.map(l => l.lapTime)) : null;

  return (

    <div className="stopwatch">

      <h1>React Stopwatch</h1>

      <div className="display">
        {formatTime(elapsedTime)}
      </div>

      <div className="controls">

        <button className="start" onClick={start} disabled={isRunning}>
          Start
        </button>

        <button className="stop" onClick={stop} disabled={!isRunning}>
          Stop
        </button>

        <button className="reset" onClick={reset}>
          Reset
        </button>

        <button className="lap" onClick={addLap}>
          Lap
        </button>

        <button className="clear" onClick={clearHistory}>
          Clear
        </button>

      </div>

      <div className="lap-container">

        <h3>Lap History</h3>

        <ul>

          {laps.map((lap,index)=>{

            let className="";

            if(lap.lapTime === fastest) className="fastest";
            if(lap.lapTime === slowest) className="slowest";

            return(

              <li key={index} className={className}>

                <strong>Lap {index+1}</strong>

                <div>Lap Time : {formatTime(lap.lapTime)}</div>

                <div>Total Time : {formatTime(lap.totalTime)}</div>

                <small>{lap.date} | {lap.time}</small>

              </li>

            )

          })}

        </ul>

      </div>

    </div>

  );
}

export default Stopwatch;