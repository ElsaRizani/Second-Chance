package com.example.demo.application;

import com.example.demo.infrastructure.AdoptionApplicationEntity;
import com.example.demo.infrastructure.AdoptionContractEntity;
import com.example.demo.infrastructure.AdoptionContractRepository;
import com.example.demo.infrastructure.CitizenProfileEntity;
import com.example.demo.infrastructure.DogEntity;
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

import java.io.ByteArrayOutputStream;
import java.time.LocalDate;

@Service
public class AdoptionContractPdfService {

    private final AdoptionContractRepository contractRepository;
    private final ShelterService shelterService;

    public AdoptionContractPdfService(
            AdoptionContractRepository contractRepository,
            ShelterService shelterService) {
        this.contractRepository = contractRepository;
        this.shelterService = shelterService;
    }

    @Transactional(readOnly = true)
    public byte[] generateContractPdf(Long applicationId) {
        AdoptionContractEntity contract = contractRepository.findByApplication_Id(applicationId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Kontrata për aplikimin me ID " + applicationId + " nuk u gjet."));

        AdoptionApplicationEntity app = contract.getApplication();
        DogEntity dog = app != null ? app.getDog() : null;
        CitizenProfileEntity citizen = app != null ? app.getCitizen() : null;

        String adopterName = (citizen != null && citizen.getUserid() != null
                && citizen.getUserid().getFullName() != null
                && !citizen.getUserid().getFullName().isBlank())
                        ? citizen.getUserid().getFullName()
                        : "__________________________";

        String adopterEmail = (citizen != null && citizen.getUserid() != null
                && citizen.getUserid().getEmail() != null)
                        ? citizen.getUserid().getEmail()
                        : "—";

        String dogName = (dog != null && dog.getName() != null) ? dog.getName() : "—";
        String dogBreed = (dog != null && dog.getBreed() != null) ? dog.getBreed() : "—";
        String dogAge = (dog != null) ? dog.getEstimatedAge() + " vjet" : "—";
        String dogHealth = (dog != null && dog.getHealthCondition() != null)
                ? dog.getHealthCondition()
                : "—";

        String shelterName = "Strehimorja e Qenve";
        if (dog != null && dog.getShelterId() != null) {
            shelterName = shelterService.getShelterNameById(dog.getShelterId());
        }

        LocalDate date = contract.getContractDate() != null
                ? contract.getContractDate()
                : LocalDate.now();
        String feeStatusText = contract.isFeePaid() ? "E paguar" : "Pa pagesë / Në pritje";
        String notesText = (contract.getNotes() != null && !contract.getNotes().isBlank())
                ? contract.getNotes().trim()
                : "Nuk ka shënime shtesë.";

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

            Paragraph headerTop = new Paragraph("REPUBLIKA E KOSOVËS - SISTEMI I STREHIMOREVE", smallBold);
            headerTop.setAlignment(Element.ALIGN_CENTER);
            document.add(headerTop);

            Paragraph title = new Paragraph("KONTRATË PËR ADOPTIMIN E QENIT", titleFont);
            title.setAlignment(Element.ALIGN_CENTER);
            title.setSpacingBefore(4);
            document.add(title);

            Paragraph meta = new Paragraph(
                    "Nr. i Kontratës: #" + contract.getId()
                            + "   |   Aplikimi: #" + applicationId
                            + "   |   Data: " + date,
                    subtitleFont);
            meta.setAlignment(Element.ALIGN_CENTER);
            meta.setSpacingAfter(12);
            document.add(meta);

            Paragraph legalIntro = new Paragraph(
                    "Kjo kontratë lidhet në mbështetje të Ligjit Nr. 02/L-10 për Kujdesin ndaj Kafshëve "
                            + "në Republikën e Kosovës dhe akteve nënligjore për mbrojtjen, regjistrimin dhe "
                            + "mirëqenien e kafshëve shoqëruese.",
                    bodyFont);
            legalIntro.setSpacingAfter(10);
            document.add(legalIntro);

            PdfPTable infoTable = new PdfPTable(2);
            infoTable.setWidthPercentage(100);
            infoTable.setSpacingAfter(12);

            addRow(infoTable, "Strehimorja (Dhënësi):", shelterName, smallBold, smallBody);
            addRow(infoTable, "Adoptuesi (Marrësi):", adopterName, smallBold, smallBody);
            addRow(infoTable, "Kontakti (Email):", adopterEmail, smallBold, smallBody);
            addRow(infoTable, "Nr. Letërnjoftimit:", "______________________", smallBold, smallBody);
            addRow(infoTable, "Emri & Raca e Qenit:", dogName + " (" + dogBreed + ")", smallBold, smallBody);
            addRow(infoTable, "Mosha & Gjendja:", dogAge + " | " + dogHealth, smallBold, smallBody);
            addRow(infoTable, "Tarifa e Adoptimit:", feeStatusText, smallBold, smallBody);
            addRow(infoTable, "Statusi i Kontratës:",
                    contract.getStatus() != null ? contract.getStatus().toString() : "FINALIZUAR",
                    smallBold, smallBody);

            document.add(infoTable);

            document.add(new Paragraph("Nenet dhe Detyrimet Ligjore", headingFont));
            addClause(document,
                    "Neni 1 - Qëllimi: Adoptuesi pranon në kujdestari/pronësi qenin e përcaktuar më lartë "
                            + "vetëm si kafshë shoqëruese. Ndalohet rreptësisht përdorimi për luftime, keqtrajtim "
                            + "ose mbarështim komercial të pakontrolluar.",
                    bodyFont);
            addClause(document,
                    "Neni 2 - Kujdesi dhe Mirëqenia: Në perputhje me Ligjin Nr. 02/L-10 për Kujdesin ndaj "
                            + "Kafshëve, adoptuesi obligohet të sigurojë ushqim të mjaftueshëm, ujë të pastër, "
                            + "strehim të pershtatshëm dhe trajtim human të përhershëm.",
                    bodyFont);
            addClause(document,
                    "Neni 3 - Kujdesi Veterinar & Identifikimi: Adoptuesi obligohet të kryejë vaksinimet "
                            + "e rregullta, trajtimet antiparazitare, vizitat veterinare kur është e nevojshme "
                            + "dhe të mbajë të përditësuara të dhënat e identifikimit/mikrocipimit.",
                    bodyFont);
            addClause(document,
                    "Neni 4 - Ndalimi i Braktisjes: Braktisja e kafshës në rrugë ose vende publike është "
                            + "e ndaluar me ligj. Në rast pamundesie të vazhdimit të kujdesit, adoptuesi "
                            + "duhet të njoftojë strehimoren për kthimin ose sistemimin e ligjshëm të qenit.",
                    bodyFont);

            Paragraph notesHeading = new Paragraph("Shënime dhe Kushte Shtesë", headingFont);
            notesHeading.setSpacingBefore(6);
            document.add(notesHeading);

            Paragraph notesPara = new Paragraph(notesText, bodyFont);
            notesPara.setSpacingAfter(18);
            document.add(notesPara);

            // nenshkrimet e palëve
            PdfPTable signTable = new PdfPTable(2);
            signTable.setWidthPercentage(100);
            signTable.setSpacingBefore(10);

            PdfPCell leftSign = new PdfPCell(new Phrase(
                    "Përfaqesuesi i Strehimores\n(" + shelterName + ")\n\n"
                            + "Nënshkrimi / Vula:\n___________________________",
                    smallBody));
            leftSign.setBorder(PdfPCell.NO_BORDER);

            PdfPCell rightSign = new PdfPCell(new Phrase(
                    "Adoptuesi\n(" + adopterName + ")\n\n"
                            + "Nënshkrimi:\n___________________________",
                    smallBody));
            rightSign.setBorder(PdfPCell.NO_BORDER);

            signTable.addCell(leftSign);
            signTable.addCell(rightSign);
            document.add(signTable);

            document.close();
            return out.toByteArray();
        } catch (DocumentException ex) {
            throw new IllegalStateException("Gabim gjatë gjenerimit të PDF-së së kontratës.", ex);
        } catch (Exception ex) {
            throw new IllegalStateException("Gabim gjatë përgatitjes së dokumentit PDF.", ex);
        }
    }

    private void addRow(PdfPTable table, String label, String value, Font labelFont, Font valueFont) {
        PdfPCell c1 = new PdfPCell(new Phrase(label, labelFont));
        c1.setPadding(6);
        PdfPCell c2 = new PdfPCell(new Phrase(value, valueFont));
        c2.setPadding(6);
        table.addCell(c1);
        table.addCell(c2);
    }

    private void addClause(Document doc, String text, Font font) throws DocumentException {
        Paragraph p = new Paragraph(text, font);
        p.setSpacingBefore(4);
        p.setSpacingAfter(4);
        doc.add(p);
    }
}