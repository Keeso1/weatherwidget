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
  const [disabled, setDisabled] = useState(true);
  const dayNames = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];
  const monthNames = [
    "January",
    "Febuary",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setDisabled(false);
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
  ): Record<string, Record<string, number[]>> | undefined {
    if (!weatherTimeSeries) {
      return undefined;
    }
    return weatherTimeSeries.reduce(
      (acc: Record<string, Record<string, number[]>>, seriesItem: Series) => {
        const [date, timeWithSeconds] = seriesItem.validTime.split("T");
        const time = timeWithSeconds.substring(0, 5); // Get "HH:MM"

        if (!acc[date]) {
          acc[date] = {};
        }
        acc[date][time] = [seriesItem.temp, seriesItem.symbol];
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
    hour = hour === 0 ? 12 : hour;
    return `${hour} ${ampm}`;
  }

  return (
    <div>
      <div className={`flex flex-row justify-between ${disabled && "hidden"} `}>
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
                {Math.max(
                  ...Object.values(consolidatedData[today]).map((v) => v[0]),
                )}
                °C L:
                {Math.min(
                  ...Object.values(consolidatedData[today]).map((v) => v[0]),
                )}
                °C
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

      <div className={`flex p-2 border-2 shadow-black ${disabled && "hidden"}`}>
        {consolidatedData &&
          Object.entries(consolidatedData[today]).map(
            ([time, tempAndSymbols]) => {
              return (
                <div
                  key={time}
                  className="flex flex-row p-4 border-2 shadow-black justify-between"
                >
                  <div>
                    <p>{formatTimeToAmPm(time)}</p>
                    <Image
                      height={50}
                      width={50}
                      src={`/icons/icon${tempAndSymbols[1].toString()}.svg`}
                      alt="weatherIcon"
                    />
                    <p>{tempAndSymbols[0]} °C</p>
                  </div>
                </div>
              );
            },
          )}
      </div>

      <div className={`flex p-2 border-2 shadow-black ${disabled && "hidden"}`}>
        {consolidatedData &&
          Object.entries(consolidatedData).map(([date, timeTempMap], index) => {
            if (date !== today) {
              const temps = Object.values(timeTempMap);
              const maxTemp = Math.max(...temps.map((value) => value[0]));
              const minTemp = Math.min(...temps.map((value) => value[0]));
              return (
                <div
                  key={date}
                  className="flex flex-col p-4 border-2 shadow-black gap-2"
                >
                  <h3 className="font-bold">
                    {index > 7
                      ? `${new Date(date).getDate().toString()} ${monthNames[new Date(date).getMonth()]}`
                      : dayNames[new Date(date).getDay()]}
                  </h3>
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
