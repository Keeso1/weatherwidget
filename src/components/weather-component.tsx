"use client";

import { useState } from "react";
import { Weather, Series } from "@/lib/types";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import Image from "next/image";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "./ui/carousel";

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

  function formatTimeToAmPm(time24: string): string {
    const [hourStr] = time24.split(":");
    let hour = parseInt(hourStr, 10);
    const ampm = hour >= 12 ? "PM" : "AM";
    hour = hour % 12;
    hour = hour === 0 ? 12 : hour;
    return `${hour} ${ampm}`;
  }

  return (
    <div className="p-4">
      <Card className="w-full max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Weather Forecast</CardTitle>
          <form onSubmit={handleSubmit} className="flex gap-2 pt-4">
            <Input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Enter a location"
            />
            <Button type="submit">Get Weather</Button>
          </form>
          {error && <p className="text-red-500 text-sm pt-2">{error}</p>}
        </CardHeader>
        <CardContent className={disabled ? "hidden" : ""}>
          <div className="flex flex-col md:flex-row justify-between items-center pb-4">
            <div className="flex items-center gap-4">
              <Image
                width={80}
                height={80}
                src={`/icons/icon${weather?.timeseries[0].symbol.toString()}.svg`}
                alt="weatherIcon"
              />
              <div className="flex flex-col">
                <h2 className="text-xl font-semibold">
                  {weather?.location.name}
                </h2>
                <h1 className="text-5xl font-bold">
                  {weather?.timeseries?.[0]?.temp}°C
                </h1>
              </div>
            </div>
            <div className="flex flex-col items-end">
              <h2 className="font-semibold">
                {weather?.timeseries[0].summary}
              </h2>
              {consolidatedData && consolidatedData[today] && (
                <div>
                  <p className="text-sm">
                    H:{" "}
                    {Math.max(
                      ...Object.values(consolidatedData[today]).map(
                        (v) => v[0],
                      ),
                    )}
                    °C L:{" "}
                    {Math.min(
                      ...Object.values(consolidatedData[today]).map(
                        (v) => v[0],
                      ),
                    )}
                    °C
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="pt-4">
            <h3 className="font-bold pb-2">Today&apos;s Forecast</h3>
            <Carousel>
              <CarouselContent>
                {consolidatedData &&
                  consolidatedData[today] &&
                  Object.entries(consolidatedData[today]).map(
                    ([time, tempAndSymbols]) => (
                      <CarouselItem
                        key={time}
                        className="basis-1/4 md:basis-1/6 lg:basis-1/8"
                      >
                        <div className="flex flex-col items-center p-2 rounded-lg">
                          <p className="font-semibold">
                            {formatTimeToAmPm(time)}
                          </p>
                          <Image
                            height={50}
                            width={50}
                            src={`/icons/icon${tempAndSymbols[1].toString()}.svg`}
                            alt="weatherIcon"
                          />
                          <p className="font-semibold">{tempAndSymbols[0]}°C</p>
                        </div>
                      </CarouselItem>
                    ),
                  )}
              </CarouselContent>
              <CarouselPrevious />
              <CarouselNext />
            </Carousel>
          </div>

          <div className="pt-6">
            <h3 className="font-bold pb-2">5-Day Forecast</h3>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {consolidatedData &&
                Object.entries(consolidatedData)
                  .slice(1, 6)
                  .map(([date, timeTempMap]) => {
                    const temps = Object.values(timeTempMap);
                    const maxTemp = Math.max(...temps.map((value) => value[0]));
                    const minTemp = Math.min(...temps.map((value) => value[0]));
                    return (
                      <div
                        key={date}
                        className="flex flex-col items-center p-4 rounded-lg "
                      >
                        <h3 className="font-bold">
                          {dayNames[new Date(date).getDay()]}
                        </h3>

                        <p className="text-sm">H: {maxTemp}°C</p>
                        <p className="text-sm">L: {minTemp}°C</p>
                      </div>
                    );
                  })}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
