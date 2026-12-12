from pipeline import analyze_value, read_destinations, write_both

if __name__ == "__main__":
    write_both("value.json", analyze_value(read_destinations()))
    print("Wrote value.json")
