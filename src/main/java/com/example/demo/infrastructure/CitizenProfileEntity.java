package com.example.demo.infrastructure;

import jakarta.persistence.*;
import java.util.List;

@Entity
@Table(name = "citizenProfile", uniqueConstraints = {
    @UniqueConstraint(name = "citizen_user", columnNames = { "user_id" }),
    @UniqueConstraint(name = "citizen_phone", columnNames = { "phone" }),
    @UniqueConstraint(name = "citizen_personal_id", columnNames = { "personal_id" })
})
public class CitizenProfileEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "user_id")
    private UserEntity userid;

    private String address;
    private String phone;

    @Column(name = "personal_id", unique = true, nullable = false)
    private String personalId;

    @OneToMany(mappedBy = "reporter", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<StrayReportEntity> strayReports;

    @OneToMany(mappedBy = "citizen", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<SurrenderRecordEntity> surrenderRecords;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public UserEntity getUserid() {
        return userid;
    }

    public void setUserid(UserEntity userid) {
        this.userid = userid;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getPersonalId() {
        return personalId;
    }

    public void setPersonalId(String personalId) {
        this.personalId = personalId;
    }

    public List<StrayReportEntity> getStrayReports() {
        return strayReports;
    }

    public void setStrayReports(List<StrayReportEntity> strayReports) {
        this.strayReports = strayReports;
    }

    public List<SurrenderRecordEntity> getSurrenderRecords() {
        return surrenderRecords;
    }

    public void setSurrenderRecords(List<SurrenderRecordEntity> surrenderRecords) {
        this.surrenderRecords = surrenderRecords;
    }
}