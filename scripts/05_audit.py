from pipeline import audit_data, read_destinations, write_both

if __name__ == "__main__":
    write_both("audit.json", audit_data(read_destinations()))
    print("Wrote audit.json")
