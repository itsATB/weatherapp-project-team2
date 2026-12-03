package com.bptn.weatherapp.service;

import java.sql.Timestamp;
import java.time.Instant;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import com.bptn.weatherapp.domain.FavouriteCityResponse;
import com.bptn.weatherapp.exception.domain.CityNotFoundException;
import com.bptn.weatherapp.exception.domain.FavouriteCityExistsException;
import com.bptn.weatherapp.exception.domain.FavouriteCityMaxReachedException;
import com.bptn.weatherapp.exception.domain.FavouriteCityNotUserException;
import com.bptn.weatherapp.exception.domain.UserNotFoundException;
import com.bptn.weatherapp.jpa.City;
import com.bptn.weatherapp.jpa.FavouriteCity;
import com.bptn.weatherapp.jpa.User;
import com.bptn.weatherapp.provider.ResourceProvider;
import com.bptn.weatherapp.repository.CityRepository;
import com.bptn.weatherapp.repository.FavouriteCityRepository;
import com.bptn.weatherapp.repository.UserRepository;


@Service
public class FavouriteCityService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CityRepository cityRepository;

    @Autowired
    private FavouriteCityRepository favouriteCityRepository;

    @Autowired
    private ResourceProvider provider;

    public void createFavouriteCity(Integer cityId) {
        String username = SecurityContextHolder.getContext()
                .getAuthentication()
                .getName();

        User user = this.userRepository.findByUsername(username)
                .orElseThrow(() -> new UserNotFoundException(
                        "User not found with username: " + username
                ));

        City city = this.cityRepository.findById(cityId)
                .orElseThrow(() -> new CityNotFoundException(
                        "City not found with cityId: " + cityId
                ));

        if (this.favouriteCityRepository
                .findByUser_UserIdAndCity_CityId(user.getUserId(), city.getCityId())
                .isPresent()) {
            throw new FavouriteCityExistsException(
                    "Favourite city already exists for user and city."
            );
        }

        if (this.favouriteCityRepository.countByUser_UserId(user.getUserId())
                >= this.provider.getMaxFavouriteCities()) {
            throw new FavouriteCityMaxReachedException(
                    "Maximum number of favourite cities reached."
            );
        }

        FavouriteCity favouriteCity = new FavouriteCity();
        favouriteCity.setUser(user);
        favouriteCity.setCity(city);
        favouriteCity.setCreatedOn(Timestamp.from(Instant.now()));

        this.favouriteCityRepository.save(favouriteCity);
    }

    public FavouriteCityResponse getFavouriteCities() {
        String username = SecurityContextHolder.getContext()
                .getAuthentication()
                .getName();

        User user = this.userRepository.findByUsername(username)
                .orElseThrow(() -> new UserNotFoundException(
                        "User not found with username: " + username
                ));

        List<FavouriteCity> favouriteCities = this.favouriteCityRepository.findByUser_UserId(user.getUserId());

        int maxFavouriteCities = this.provider.getMaxFavouriteCities();

        FavouriteCityResponse response = new FavouriteCityResponse(favouriteCities, maxFavouriteCities);
        return response;
    }

    // A void method that deletes a FavouriteCity by favouriteCityId called deleteFavouriteCity()
    public void deleteFavouriteCity(Integer favouriteCityId) {
        String username = SecurityContextHolder.getContext()
                .getAuthentication()
                .getName();

        User user = this.userRepository.findByUsername(username)
                .orElseThrow(() -> new UserNotFoundException(
                        "User not found with username: " + username
                ));

        FavouriteCity favouriteCity = this.favouriteCityRepository.findById(favouriteCityId)
                .orElseThrow(() -> new CityNotFoundException(
                        "Favourite city not found with favouriteCityId: " + favouriteCityId
                ));

        if (!favouriteCity.getUser().getUserId().equals(user.getUserId())) {
            throw new FavouriteCityNotUserException(
                    "Favourite city does not belong to the authenticated user."
            );
        }

        // Update the Exception Handler with the new Exceptions you’ve created.
        

        this.favouriteCityRepository.delete(favouriteCity);
    }
}