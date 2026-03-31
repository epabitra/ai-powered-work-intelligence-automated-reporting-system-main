package com.workintel.web.controller;

import com.workintel.service.WorkLogService;
import com.workintel.web.dto.worklog.WorkLogRequestDto;
import com.workintel.web.dto.worklog.WorkLogResponseDto;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;

import static com.workintel.common.constants.ApiConstants.WORK_LOGS;

@RestController
@RequestMapping(WORK_LOGS)
@RequiredArgsConstructor
public class WorkLogController {

    private final WorkLogService workLogService;

    @GetMapping
    public ResponseEntity<Page<WorkLogResponseDto>> search(
            @RequestParam(required = false) Long userId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @PageableDefault(size = 20, sort = "logDate", direction = Sort.Direction.DESC)
                    Pageable pageable) {
        return ResponseEntity.ok(workLogService.search(userId, from, to, pageable));
    }

    @GetMapping("/{id}")
    public ResponseEntity<WorkLogResponseDto> get(@PathVariable Long id) {
        return ResponseEntity.ok(workLogService.getById(id));
    }

    @PostMapping
    public ResponseEntity<WorkLogResponseDto> create(@Valid @RequestBody WorkLogRequestDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(workLogService.create(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<WorkLogResponseDto> update(
            @PathVariable Long id, @Valid @RequestBody WorkLogRequestDto dto) {
        return ResponseEntity.ok(workLogService.update(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        workLogService.softDelete(id);
        return ResponseEntity.noContent().build();
    }
}
