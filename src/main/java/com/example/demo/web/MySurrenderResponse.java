package com.example.demo.web;

import com.example.demo.application.SurrenderRecordService.SurrenderWithStatus;

import java.time.LocalDate;

public record MySurrenderResponse(
        Long id,
        String reason,
        LocalDate surrenderDate,
        boolean accepted,    // true kur qeni eshte regjistruar ne strehimore
        String dogName,      // null kur eshte ende ne pritje
        String shelterName   // null kur eshte ende ne pritje
) {
    public static MySurrenderResponse from(SurrenderWithStatus item) {
        var record = item.record();
        var dog = item.dog();
        return new MySurrenderResponse(
                record.getId(),
                record.getReason(),
                record.getSurrenderDate(),
                dog != null,
                dog != null ? dog.getName() : null,
                item.shelterName()
        );
    }
}