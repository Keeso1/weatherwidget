import WeatherComponent from "@/components/weather-component";

export default function Home() {
  return (
    (<main>
      <div
        className="flex flex-col items-center justify-center w-full pt-10">
        <h1 className="text-4xl font-bold">Weather</h1>
        <p className="text-muted-foreground">
          Enter a location to get the weather forecast
        </p>
      </div>
      <WeatherComponent />
    </main>)
  );
}
