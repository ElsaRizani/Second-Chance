package com.example.demo.application;

import com.example.demo.infrastructure.AdoptionApplicationEntity;
import com.example.demo.infrastructure.AdoptionApplicationRepository;
import com.example.demo.infrastructure.DogEntity;
import com.example.demo.infrastructure.DogRepository;
import java.io.ByteArrayOutputStream;
import java.time.LocalDate;
import java.util.List;
import org.openpdf.text.Document;
import org.openpdf.text.DocumentException;
import org.openpdf.text.Element;
import org.openpdf.text.Font;
import org.openpdf.text.FontFactory;
import org.openpdf.text.PageSize;
import org.openpdf.text.Paragraph;
import org.openpdf.text.Phrase;
import org.openpdf.text.pdf.PdfPCell;
import org.openpdf.text.pdf.PdfPTable;
import org.openpdf.text.pdf.PdfWriter;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DogProfilePdfService {

    private final DogRepository dogRepository;
    private final ShelterService shelterService;
    private final AdoptionApplicationRepository adoptionApplicationRepository;

    public DogProfilePdfService(
            DogRepository dogRepository,
            ShelterService shelterService,
            AdoptionApplicationRepository adoptionApplicationRepository) {
        this.dogRepository = dogRepository;
        this.shelterService = shelterService;
        this.adoptionApplicationRepository = adoptionApplicationRepository;
    }

    @Transactional(readOnly = true)
    public byte[] generateDogProfilePdf(Long dogId) {
        DogEntity dog = dogRepository.findById(dogId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Qeni me ID " + dogId + " nuk u gjet."));

        String shelterName = "Pa strehimore";
        if (dog.getShelterId() != null) {
            shelterName = shelterService.getShelterNameById(dog.getShelterId());
        }

        String statusText = dog.getStatus() != null ? dog.getStatus().toString() : "I panjohur";
        boolean isAdopted = "ADOPTED".equalsIgnoreCase(statusText);

        AdoptionApplicationEntity matchedApp = null;
        if (isAdopted) {
            List<AdoptionApplicationEntity> allApps = adoptionApplicationRepository.findAll();
            matchedApp = allApps.stream()
                    .filter(app -> app.getDog() != null && dogId.equals(app.getDog().getId()))
                    .findFirst()
                    .orElse(null);
        }

        String dogName = (dog.getName() != null && !dog.getName().isBlank()) ? dog.getName() : "—";
        String breed = (dog.getBreed() != null && !dog.getBreed().isBlank()) ? dog.getBreed() : "E panjohur";
        String ageText = dog.getEstimatedAge() + " vjeç";
        String healthText = (dog.getHealthCondition() != null && !dog.getHealthCondition().isBlank())
                ? dog.getHealthCondition()
                : "E panjohur";

        Long captureId = (dog.getCaptureRecord() != null) ? dog.getCaptureRecord().getId() : null;
        Long surrenderId = (dog.getSurrenderRecord() != null) ? dog.getSurrenderRecord().getId() : null;

        String originType = dog.getOriginType();
        if (originType == null || originType.isBlank()) {
            if (captureId != null) {
                originType = "CAPTURE";
            } else if (surrenderId != null) {
                originType = "SURRENDER";
            }
        }

        String originLabel = formatOriginType(originType);
        String intakeDateText = (dog.getIntakeDate() != null) ? dog.getIntakeDate().toString() : "—";
        String originNotesText = (dog.getOriginNotes() != null && !dog.getOriginNotes().isBlank())
                ? dog.getOriginNotes().trim()
                : "Nuk ka shënime shtesë për prejardhjen.";

        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Document document = new Document(PageSize.A4, 42, 42, 42, 42);
            PdfWriter.getInstance(document, out);
            document.open();

            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 15);
            Font subtitleFont = FontFactory.getFont(FontFactory.HELVETICA, 10);
            Font headingFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 11);
            Font bodyFont = FontFactory.getFont(FontFactory.HELVETICA, 10);
            Font smallBold = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 9);
            Font smallBody = FontFactory.getFont(FontFactory.HELVETICA, 9);

            Paragraph headerTop = new Paragraph("REPUBLIKA E KOSOVËS - SISTEMI I STREHIMOREVE \"SECOND-CHANCE\"",
                    smallBold);
            headerTop.setAlignment(Element.ALIGN_CENTER);
            document.add(headerTop);

            Paragraph title = new Paragraph("DOSJA ZYRTARE E QENIT", titleFont);
            title.setAlignment(Element.ALIGN_CENTER);
            title.setSpacingBefore(4);
            document.add(title);

            Paragraph meta = new Paragraph(
                    "ID e Qenit: #" + dog.getId()
                            + "   |   Emri: " + dogName
                            + "   |   Gjeneruar më: " + LocalDate.now(),
                    subtitleFont);
            meta.setAlignment(Element.ALIGN_CENTER);
            meta.setSpacingAfter(14);
            document.add(meta);

            document.add(new Paragraph("Të dhënat bazë dhe të strehimores", headingFont));
            PdfPTable infoTable = new PdfPTable(2);
            infoTable.setWidthPercentage(100);
            infoTable.setSpacingBefore(6);
            infoTable.setSpacingAfter(12);

            addRow(infoTable, "ID:", "#" + dog.getId(), smallBold, smallBody);
            addRow(infoTable, "Emri:", dogName, smallBold, smallBody);
            addRow(infoTable, "Raca:", breed, smallBold, smallBody);
            addRow(infoTable, "Mosha e vlerësuar:", ageText, smallBold, smallBody);
            addRow(infoTable, "Gjendja shëndetësore:", healthText, smallBold, smallBody);
            addRow(infoTable, "Statusi aktual:", statusText, smallBold, smallBody);
            addRow(infoTable, "Strehimorja:", shelterName, smallBold, smallBody);
            document.add(infoTable);

            document.add(new Paragraph("Prejardhja dhe pranimi në strehimore", headingFont));
            PdfPTable originTable = new PdfPTable(2);
            originTable.setWidthPercentage(100);
            originTable.setSpacingBefore(6);
            originTable.setSpacingAfter(8);

            addRow(originTable, "Lloji i prejardhjes:", originLabel, smallBold, smallBody);
            addRow(originTable, "Data e pranimit:", intakeDateText, smallBold, smallBody);
            if (captureId != null) {
                addRow(originTable, "Regjistrimi i kapjes:", "#" + captureId, smallBold, smallBody);
            }
            if (surrenderId != null) {
                addRow(originTable, "Regjistrimi i dorëzimit:", "#" + surrenderId, smallBold, smallBody);
            }
            document.add(originTable);

            Paragraph notesPara = new Paragraph("Shënime prejardhjeje: " + originNotesText, bodyFont);
            notesPara.setSpacingAfter(12);
            document.add(notesPara);

            if (isAdopted) {
                document.add(new Paragraph("Të dhënat e adoptimit", headingFont));
                PdfPTable adoptTable = new PdfPTable(2);
                adoptTable.setWidthPercentage(100);
                adoptTable.setSpacingBefore(6);
                adoptTable.setSpacingAfter(12);

                String adopterName = "—";
                String appIdText = "—";
                String appDateText = "—";

                if (matchedApp != null) {
                    appIdText = "#" + matchedApp.getId();
                    if (matchedApp.getApplicationDate() != null) {
                        appDateText = matchedApp.getApplicationDate().toString();
                    }
                    if (matchedApp.getCitizen() != null
                            && matchedApp.getCitizen().getUserid() != null
                            && matchedApp.getCitizen().getUserid().getFullName() != null) {
                        adopterName = matchedApp.getCitizen().getUserid().getFullName();
                    }
                }

                addRow(adoptTable, "Adoptuesi:", adopterName, smallBold, smallBody);
                addRow(adoptTable, "Aplikimi:", appIdText, smallBold, smallBody);
                addRow(adoptTable, "Data e aplikimit:", appDateText, smallBold, smallBody);
                document.add(adoptTable);
            }

            Paragraph footerNote = new Paragraph(
                    "Dokument i gjeneruar nga sistemi i menaxhimit të strehimoreve \"Second Chance\" në mbështetje të "
                            + "Ligjit Nr. 02/L-10 për Kujdesin ndaj Kafshëve.",
                    smallBody);
            footerNote.setSpacingBefore(12);
            document.add(footerNote);

            document.close();
            return out.toByteArray();
        } catch (DocumentException ex) {
            throw new IllegalStateException("Gabim gjatë gjenerimit të PDF-së së dosjes së qenit.", ex);
        } catch (Exception ex) {
            throw new IllegalStateException("Gabim gjatë përgatitjes së dokumentit PDF të qenit.", ex);
        }
    }

    private String formatOriginType(String originType) {
        if (originType == null || originType.isBlank()) {
            return "E panjohur";
        }
        return switch (originType.trim().toUpperCase()) {
            case "CAPTURE" -> "Kapje (Qen endacak)";
            case "SURRENDER" -> "Dorëzim";
            case "ADMIN_MANUAL" -> "Regjistrim direkt nga administratori";
            default -> originType;
        };
    }

    private void addRow(PdfPTable table, String label, String value, Font labelFont, Font valueFont) {
        PdfPCell c1 = new PdfPCell(new Phrase(label, labelFont));
        c1.setPadding(6);
        PdfPCell c2 = new PdfPCell(new Phrase(value, valueFont));
        c2.setPadding(6);
        table.addCell(c1);
        table.addCell(c2);
    }
}