const findBtn = document.getElementById("findBtn");
const currentYear = new Date().getFullYear();
const dateFeedback = document.getElementById("dateFeedback");
const token =
  "pk.eyJ1Ijoic3RlbWVuZG96YWNzdW1iIiwiYSI6ImNtcmgwM2R3MjBxYTUzMHBya2UyNWN5dm4ifQ.mcF10ne0x846btW4b23RQg";
const demoDataURI =
  "https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&jsonerror=true";
const countDataURI =
  "https://earthquake.usgs.gov/fdsnws/count/1/query?jsonerror=true";

findBtn.addEventListener("click", async () => {
  const startDate = document.getElementById("startDate").value;
  const endDate = document.getElementById("endDate").value;
  const startDateYear = parseInt(startDate.split("-")[0], 10);
  const endDateYear = parseInt(endDate.split("-")[0], 10);

  dateFeedback.hidden = true;

  // Check to ensure the year is not in the future
  if (
    !isValidDate(startDate) ||
    !isValidDate(endDate) ||
    startDateYear > currentYear ||
    endDateYear > currentYear
  ) {
    dateFeedback.textContent = "Please enter valid dates.";
    dateFeedback.hidden = false;
    return;
  }
  if (new Date(startDate) > new Date(endDate)) {
    dateFeedback.textContent = "Start date must be before end date.";
    dateFeedback.hidden = false;
    return;
  }
  try {
    const mapData = await getMapData(startDate, endDate);
    const earthquakeCount = await getEarthquakeCount(startDate, endDate);

    updateMapData(mapData);
    dateFeedback.textContent = `Earthquake count: ${earthquakeCount}`;
    dateFeedback.hidden = false;
    console.log(`Earthquake count: ${earthquakeCount}`);
  } catch (error) {
    dateFeedback.textContent = `Error fetching map data: ${error.message}`;
    dateFeedback.hidden = false;
  }
});

// Converts an epoch timestamp to a human-readable date string.
// Used to convert the epoch time from the earthquake data.
const epochToDate = (epoch) => {
  return new Date(epoch).toDateString();
};

// Does a basic validation to check if the date string can be converted to a valid Date object.
const isValidDate = (dateStr) => {
  return !isNaN(new Date(dateStr));
};

const map = new mapboxgl.Map({
  accessToken: token,
  container: "map",
  style: "mapbox://styles/mapbox/standard", // Use the standard style for the map
  projection: "equirectangular", // display the map as a globe
  zoom: 3, // initial zoom level, 0 is the world view, higher values zoom in
  center: [-97.646484, 39.368279], // center the map on this longitude and latitude
});

map.addControl(new mapboxgl.NavigationControl());
// map.scrollZoom.disable();

map.on("style.load", () => {
  map.setFog({}); // Set the default atmosphere style
});

// Added a promise to get if the style is loaded. There were intermitted issues where
// the style may not have be loaded.
const mapReady = new Promise((resolve) => {
  if (map.isStyleLoaded()) {
    resolve();
  } else {
    map.once("style.load", resolve);
  }
});

const getMapData = async (startDate, endDate) => {
  let uri = `${demoDataURI}&starttime=${startDate}&endtime=${endDate}`;
  // const responseMapData = await fetch(uri);
  // return await responseMapData.json();
  // return fetch(uri)
  //   .then((response) => {
  //     if (!response.ok) {
  //       throw new Error(`HTTP error! status: ${response.status}`);
  //     }
  //     const data = await response.json();
  //   })
  //   .then((data) => data)
  //   .catch((error) => {
  //     console.error("Error fetching map data:", error);
  //   });
      try {
        const response = await fetch(uri);
        const data = await response.json();
        if (data.metadata && data.metadata.status === 400) {
            throw new Error(data.metadata.error);
        }
        console.log(data);
        return data;
    } catch (error) {
        if (error instanceof TypeError) {
            console.error('Network error:', error);
            throw error;
        } else {
            console.error('Error fetching data:', error);
            throw error;
        }
    }
};
const getEarthquakeCount = async (startDate, endDate) => {
  let uri = `${demoDataURI}&starttime=${startDate}&endtime=${endDate}`;
  return fetch(uri)
    .then((response) => response.json())
    .then((data) => data.metadata.count);
};

const setMapData = async (mapData) => {
  // Add source
  if (!map.getSource("earthquakes")) {
    map.addSource("earthquakes", {
      type: "geojson",
      data: mapData,
    });
  }

  // Add Layer to map.
  if (!map.getLayer("point-layer")) {
    map.addLayer({
      id: "point-layer",
      type: "circle",
      source: "earthquakes",
      paint: {
        "circle-radius": [
          "interpolate",
          ["exponential", 1.1],
          ["zoom"],
          1,
          3,
          20,
          25,
          30,
          35,
          40,
          45,
        ],
        "circle-color": "#007cbf",
      },
    });
  }
  // set the data for the source
  map.getSource("earthquakes").setData(mapData);
};

// This function updates the map data by either setting the data for the existing source or creating the source and layer if it doesn't exist.
const updateMapData = async (mapData) => {
  // Update the data for the source
  if (map.getSource("earthquakes")) {
    map.getSource("earthquakes").setData(mapData);
  } else {
    await setMapData(mapData);
  }
};

// The three map methods used here are from https://docs.mapbox.com/mapbox-gl-js/example/popup-on-click/

// When a click event occurs on a feature in the places layer, open a popup at the
// location of the feature, with description HTML from its properties.
map.addInteraction("places-click-interaction", {
  type: "click",
  target: { layerId: "point-layer" },
  handler: (e) => {
    // Copy coordinates array.
    const coordinates = e.feature.geometry.coordinates.slice();
    const mag = e.feature.properties.mag;
    const title = e.feature.properties.title;
    const earthQuakeDate = epochToDate(e.feature.properties.time);

    new mapboxgl.Popup()
      .setLngLat(coordinates)
      .setHTML(
        `<strong>${title}</strong><p><b>Magnitude:</b> ${mag}</p><p><b>Date:</b> ${earthQuakeDate}</p><p class='mt-1'><b>Note:</b> Dates are stored in UTC and may differ from your local time.</p>`,
      )
      .addTo(map);
  },
});

// Change the cursor to a pointer when the mouse is over a POI.
map.addInteraction("places-mouseenter-interaction", {
  type: "mouseenter",
  target: { layerId: "point-layer" },
  handler: () => {
    map.getCanvas().style.cursor = "pointer";
  },
});

// Change the cursor back to a pointer when it stops hovering over a POI.
map.addInteraction("places-mouseleave-interaction", {
  type: "mouseleave",
  target: { layerId: "point-layer" },
  handler: () => {
    map.getCanvas().style.cursor = "";
  },
});
