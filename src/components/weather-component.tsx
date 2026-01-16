"use client";

import { useState } from "react";
import { Weather, Series } from "@/lib/types";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import Image from "next/image";

export default function WeatherComponent() {
  const [location, setLocation] = useState("");
  const [weather, setWeather] = useState<Weather | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const response = await fetch(
      `https://weather.lexlink.se/forecast/location/${location}`,
    );

    if (!response.ok) {
      setError(
        `Error in fetching data Status code:${response.status.toString()}`,
      );
      return error;
    }

    const data = await response.json();
    setWeather(data);
  }

  function consolidatedDatesAndTemps(
    weatherTimeSeries: Series[] | undefined,
  ): Record<string, Record<string, number>> | undefined {
    if (!weatherTimeSeries) {
      return undefined;
    }
    return weatherTimeSeries.reduce(
      (acc: Record<string, Record<string, number>>, seriesItem: Series) => {
        const [date, timeWithSeconds] = seriesItem.validTime.split("T");
        const time = timeWithSeconds.substring(0, 5); // Get "HH:MM"

        if (!acc[date]) {
          acc[date] = {};
        }
        acc[date][time] = seriesItem.temp;
        return acc;
      },
      {},
    );
  }

  const consolidatedData = consolidatedDatesAndTemps(weather?.timeseries);
  const today = new Date().toISOString().split("T")[0];

  // This function is for debugging and logs the timeseries data.
  function logTimeseries() {
    if (weather) {
      console.log(
        "Weather Timeseries:",
        JSON.stringify(weather.timeseries, null, 2),
      );
    }
  }

  // Call the function to log the data when weather is available.
  logTimeseries();

  function formatTimeToAmPm(time24: string): string {
    const [hourStr] = time24.split(":");
    let hour = parseInt(hourStr, 10);
    const ampm = hour >= 12 ? "PM" : "AM";
    hour = hour % 12;
    hour = hour === 0 ? 12 : hour; // "00:MM" should be "12 AM", "12:MM" should be "12 PM"
    return `${hour} ${ampm}`;
  }

  console.log(`/icons/icon${weather?.timeseries[0].symbol.toString()}.svg`);
  return (
    <div>
      <div className="flex flex-row justify-between">
        <div className="flex flex-row gap-2">
          <Image
            width={50}
            height={50}
            src={`/icons/icon${weather?.timeseries[0].symbol.toString()}.svg`}
            alt="weatherIcon"
          />

          <div className="flex flex-col">
            <h2>{weather?.location.name}</h2>
            <h1 className="text-2xl">{weather?.timeseries?.[0]?.temp} °C</h1>
          </div>
        </div>

        <div className="flex flex-col">
          <h2>{weather?.timeseries[0].summary}</h2>
          {consolidatedData && consolidatedData[today] && (
            <div>
              <p>
                H:
                {Math.max(...Object.values(consolidatedData[today]))}°C L:
                {Math.min(...Object.values(consolidatedData[today]))}°C
              </p>
            </div>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <Input
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="Enter a location"
        />
        <Button type="submit">Change location</Button>
      </form>
      {error && <p>{error}</p>}

      <div className="flex p-2 border-2 shadow-black">
        {consolidatedData &&
          Object.entries(consolidatedData).map(([date, timeTempMap]) => {
            if (date === today) {
              return (
                <div
                  key={date}
                  className="flex flex-row p-4 border-2 shadow-black gap-2"
                >
                  {Object.entries(timeTempMap).map(([time, temp]) => (
                    <div key={time}>
                      <p>{formatTimeToAmPm(time)}</p>
                      <p>{temp} °C</p>
                    </div>
                  ))}
                </div>
              );
            }
          })}
      </div>

      <div className="flex p-2 border-2 shadow-black">
        {consolidatedData &&
          Object.entries(consolidatedData).map(([date, timeTempMap]) => {
            if (date !== today) {
              const temps = Object.values(timeTempMap);
              const maxTemp = Math.max(...temps);
              const minTemp = Math.min(...temps);
              return (
                <div
                  key={date}
                  className="flex flex-col p-4 border-2 shadow-black gap-2"
                >
                  <h3 className="font-bold">{date}</h3>
                  <p>High: {maxTemp} °C</p>
                  <p>Low: {minTemp} °C</p>
                </div>
              );
            }
          })}
      </div>
    </div>
  );
}
