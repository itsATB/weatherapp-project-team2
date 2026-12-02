
package com.bptn.weatherapp.controller;

import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.bptn.weatherapp.jpa.Weather;
import com.bptn.weatherapp.service.WeatherService;

@CrossOrigin(exposedHeaders = "Authorization")
@RestController
@RequestMapping("/weather")
public class WeatherController {

    private static final Logger logger =
            LoggerFactory.getLogger(WeatherController.class);

    @Autowired
    WeatherService weatherService;

    @GetMapping
    public List<Weather> getWeather() {

        logger.debug("Retrieving weather list");

        return this.weatherService.getWeathers();
    }
}

