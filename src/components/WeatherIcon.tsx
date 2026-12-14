interface WeatherIconProps {
  code: number;
  isDay: boolean;
  className?: string;
}

type WeatherCategory = 'sun' | 'moon' | 'cloud' | 'fog' | 'rain' | 'snow' | 'storm';

function getWeatherCategory(code: number, isDay: boolean): WeatherCategory {
  if (code === 0 || code === 1) {
    return isDay ? 'sun' : 'moon';
  }
  if (code === 2 || code === 3) {
    return 'cloud';
  }
  if (code === 45 || code === 48) {
    return 'fog';
  }
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
    return 'rain';
  }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return 'snow';
  }
  if (code >= 95 && code <= 99) {
    return 'storm';
  }
  return 'cloud';
}

function renderIconPaths(category: WeatherCategory) {
  switch (category) {
    case 'sun':
      return (
        <>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
        </>
      );
    case 'moon':
      return <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />;
    case 'fog':
      return (
        <>
          <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" />
          <path d="M16 17H7M17 21H9" />
        </>
      );
    case 'rain':
      return (
        <>
          <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" />
          <path d="M8 19v2M12 17v2M16 19v2" />
        </>
      );
    case 'snow':
      return (
        <>
          <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" />
          <path d="M8 18h.01M12 20h.01M16 18h.01" />
        </>
      );
    case 'storm':
      return (
        <>
          <path d="M6 16.326A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 .5 8.973" />
          <path d="m13 12-3 5h4l-3 5" />
        </>
      );
    case 'cloud':
      return <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />;
  }
}

export function WeatherIcon({ code, isDay, className = 'wd-icon-lg' }: WeatherIconProps) {
  const category = getWeatherCategory(code, isDay);

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {renderIconPaths(category)}
    </svg>
  );
}
