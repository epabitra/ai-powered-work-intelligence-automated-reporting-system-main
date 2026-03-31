package com.workintel.web.controller;

import com.workintel.service.EmployeeSummaryStoreService;
import com.workintel.web.dto.report.EmployeeSummaryResponseDto;
import com.workintel.web.dto.report.EmployeeSummaryUpsertRequestDto;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import static com.workintel.common.constants.ApiConstants.EMPLOYEE_SUMMARIES;

@RestController
@RequestMapping(EMPLOYEE_SUMMARIES)
@RequiredArgsConstructor
public class EmployeeSummaryController {

    private final EmployeeSummaryStoreService employeeSummaryStoreService;

    @GetMapping
    public ResponseEntity<Page<EmployeeSummaryResponseDto>> list(
            @PageableDefault(size = 20, sort = "summaryDate", direction = Sort.Direction.DESC)
                    Pageable pageable) {
        return ResponseEntity.ok(employeeSummaryStoreService.list(pageable));
    }

    @PostMapping
    public ResponseEntity<EmployeeSummaryResponseDto> upsert(
            @Valid @RequestBody EmployeeSummaryUpsertRequestDto body) {
        return ResponseEntity.ok(employeeSummaryStoreService.upsert(body));
    }
}
