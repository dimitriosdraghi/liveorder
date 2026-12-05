package com.alexandros.liveorder.config;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import com.alexandros.liveorder.model.MenuItem;
import com.alexandros.liveorder.repository.MenuItemRepository;

@Component
public class MenuDataLoader implements CommandLineRunner {

    private final MenuItemRepository menuItemRepository;

    public MenuDataLoader(MenuItemRepository menuItemRepository) {
        this.menuItemRepository = menuItemRepository;
    }

    @Override
    public void run(String... args) {
        if (menuItemRepository.count() > 0) {
            return;
        }

        menuItemRepository.saveAll(List.of(
                new MenuItem("Σουβλάκι χοιρινό", "souvlaki χοιρινό με λεμόνι", new BigDecimal("2.50")),
                new MenuItem("Σουβλάκι κοτόπουλο", "souvlaki κοτόπουλο με λεμόνι", new BigDecimal("2.50")),
                new MenuItem("Γύρος πίτα", "Πίτα με γύρο, ντομάτα, κρεμμύδι, τζατζίκι", new BigDecimal("4.80")),
                new MenuItem("Πατάτες τηγανητές", "Μερίδα φρέσκες πατάτες", new BigDecimal("3.80")),
                new MenuItem("Χωριάτικη σαλάτα", "Ντομάτα, αγγούρι, φέτα, ελιές", new BigDecimal("5.50")),
                new MenuItem("Τζατζίκι", "Μερίδα τζατζίκι", new BigDecimal("1.50")),
                new MenuItem("Τυροκαυτερή", "Μερίδα τυροκαυτερή", new BigDecimal("1.70")),
                new MenuItem("Coca-Cola", "Κουτάκι 330ml", new BigDecimal("1.80"))

        ));
    }
}
