package com.bptn.weatherapp.controller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.bptn.weatherapp.domain.FavouriteCityResponse;
import com.bptn.weatherapp.service.FavouriteCityService;

@CrossOrigin
@RestController
@RequestMapping("/favouriteCities")
public class FavouriteCityController {

    private static final Logger logger =
            LoggerFactory.getLogger(FavouriteCityController.class);

    @Autowired
    private FavouriteCityService favouriteCityService;

    @PostMapping("/{cityId}")
    public void createFavouriteCity(@PathVariable Integer cityId) {
        logger.debug("Creating favourite city with cityId: {}", cityId);
        this.favouriteCityService.createFavouriteCity(cityId);
    }

    @GetMapping
    public FavouriteCityResponse getFavouriteCities() {
        logger.debug("Retrieving favourite cities for authenticated user");
        return this.favouriteCityService.getFavouriteCities();
    }

    @DeleteMapping("/{favouriteCityId}")
    public void deleteFavouriteCity(@PathVariable Integer favouriteCityId) {
        logger.debug("Deleting favourite city with id: {}", favouriteCityId);
        this.favouriteCityService.deleteFavouriteCity(favouriteCityId);
    }
}
